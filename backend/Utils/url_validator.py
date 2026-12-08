"""URL validation helpers for outbound HTTP calls.

The onboarding wizard, webhook test view, and any future user-supplied
URL destination should route through :func:`validate_public_url` before
handing the value to ``requests.*``. Reason: an authenticated org admin
should not be able to point a webhook at ``169.254.169.254`` (AWS
metadata), ``localhost:8000/admin`` (bypass auth by hitting our own
service from inside the network), or a coworker's internal Grafana.

Scope of protection:
- Enforces ``https://`` (blocks ``file://``, ``gopher://``, unsigned
  ``http://`` traffic).
- Rejects any resolvable hostname that maps to a private / loopback /
  link-local / reserved range at *validation time*. This is a
  best-effort check — DNS answers can change between validation and
  the actual request (DNS-rebinding attack), but most CI+prod
  environments will still catch the obvious cases.

Callers wanting hardening past DNS-rebinding should use an
IP-pinned session or a dedicated egress proxy — out of scope here.
"""

import ipaddress
import re
import socket
from urllib.parse import urlparse

# Rest of the codebase raises DRF ValidationError from serializers.
# Utils shouldn't take a DRF dependency, so we raise a plain ValueError
# and let the caller convert.


def validate_public_url(url: str) -> str:
    """Return the URL if safe to fetch, else raise ``ValueError``.

    Safe means:
      - scheme is ``https``
      - hostname is present
      - every A/AAAA record for the hostname is a public routable
        address (not RFC1918, loopback, link-local, or reserved)

    Empty / falsy input raises immediately — callers who allow
    optional URLs should guard before calling.
    """
    if not url or not isinstance(url, str):
        raise ValueError("URL is required.")

    parsed = urlparse(url)

    if parsed.scheme != 'https':
        raise ValueError("URL must use https://")

    host = parsed.hostname
    if not host:
        raise ValueError("URL has no hostname.")

    # Reject any hostname that literally IS a private / loopback IP.
    # ipaddress.ip_address raises ValueError on non-IP hostnames — that
    # falls through to DNS resolution below.
    try:
        ip = ipaddress.ip_address(host)
        if _is_disallowed_ip(ip):
            raise ValueError(
                f"URL points at a non-public address ({host})."
            )
        return url
    except ValueError as exc:
        # If _is_disallowed_ip raised above, propagate as-is.
        if 'non-public' in str(exc):
            raise
        # Otherwise host is a name, not an IP — resolve it.

    try:
        addrinfo = socket.getaddrinfo(host, None)
    except socket.gaierror as exc:
        raise ValueError(f"Could not resolve hostname {host!r}: {exc}") from exc

    resolved_ips = {ai[4][0] for ai in addrinfo}
    if not resolved_ips:
        raise ValueError(f"Hostname {host!r} did not resolve.")

    for raw in resolved_ips:
        try:
            ip = ipaddress.ip_address(raw)
        except ValueError:
            continue
        if _is_disallowed_ip(ip):
            raise ValueError(
                f"Hostname {host!r} resolves to a non-public address ({raw})."
            )

    return url


_NAT64 = ipaddress.ip_network('64:ff9b::/96')


def _embedded_ipv4(ip):
    """The IPv4 address an IPv6 address carries, or None.

    IPv4-mapped (``::ffff:a.b.c.d``), 6to4 (``2002::/16``) and the NAT64
    well-known prefix (``64:ff9b::/96``). ``ipaddress`` calls the NAT64
    prefix global, so ``64:ff9b::a9fe:a9fe`` reached 169.254.169.254
    through a NAT64 gateway while passing ``is_global`` (audit 2026-11-20,
    item 3).
    """
    if getattr(ip, 'version', 4) != 6:
        return None
    mapped = ip.ipv4_mapped or ip.sixtofour
    if mapped is not None:
        return mapped
    if ip in _NAT64:
        return ipaddress.IPv4Address(int(ip) & 0xFFFFFFFF)
    return None


def _is_disallowed_ip(ip):
    """Return True for anything that is not a public unicast address.

    ``is_global`` is the rule: shared address space (100.64.0.0/10, which
    holds Alibaba's metadata service at 100.100.100.200), 192.0.0.0/24 and
    the benchmarking range 198.18.0.0/15 are neither private nor reserved,
    so the older list of ``is_*`` checks let them through. The address an
    IPv6 address wraps is checked too.
    """
    inner = _embedded_ipv4(ip)
    if inner is not None and _is_disallowed_ip(inner):
        return True
    return (
        not ip.is_global
        or ip.is_private
        or ip.is_loopback
        or ip.is_link_local
        or ip.is_reserved
        or ip.is_multicast
        or ip.is_unspecified
    )


# Cloud metadata endpoints — the concrete SSRF prize. AWS/Azure/GCP all
# share ``169.254.169.254`` on the link-local range; Alibaba uses
# ``100.100.100.200``. Their IPv6 counterparts on some platforms sit
# under fd00:ec2::. The whole link-local range is refused too (see
# _is_metadata_ip): ECS task metadata lives at 169.254.170.2, and an exact
# string match missed spellings such as ``::ffff:169.254.169.254``
# (security review 2026-11, finding 3).
_CLOUD_METADATA_HOSTS = frozenset({
    '169.254.169.254',           # AWS / Azure / GCP IMDS
    'fd00:ec2::254',             # AWS EC2 IPv6
    '100.100.100.200',           # Alibaba Cloud ECS
    'metadata.google.internal',  # GCP DNS alias
    'metadata.goog',             # GCP DNS alias
})
_CLOUD_METADATA_IPS = frozenset(
    ipaddress.ip_address(h) for h in ('fd00:ec2::254', '100.100.100.200')
)


def _is_metadata_ip(ip) -> bool:
    """True for cloud metadata addresses and anything link-local.

    IPv4-mapped and 6to4 IPv6 forms are unwrapped first so
    ``::ffff:169.254.169.254`` is the same address as ``169.254.169.254``.
    """
    inner = _embedded_ipv4(ip)
    if inner is not None:
        ip = inner
    return ip.is_link_local or ip in _CLOUD_METADATA_IPS


def _allow_private() -> bool:
    try:
        from django.conf import settings
        return bool(getattr(settings, 'OUTBOUND_ALLOW_PRIVATE_URLS', True))
    except Exception:  # noqa: BLE001 — settings not configured (plain scripts)
        return True


def validate_outbound_url(url: str) -> str:
    """Policy for URLs users configure as integration destinations.

    Used on save and again before each request (see ``Utils.outbound``):

    * http/https only;
    * cloud metadata and link-local addresses are always refused;
    * private and loopback addresses are allowed unless the install sets
      ``SEROPS_OUTBOUND_ALLOW_PRIVATE=false`` (``OUTBOUND_ALLOW_PRIVATE_URLS``).
      Self-hosted installs point at in-cluster Loki/Prometheus/Ollama; a
      multi-tenant install should not let a tenant reach its network.
    """
    validate_internal_url_no_metadata(url)
    if _allow_private():
        return url
    parsed = urlparse(url)
    host = parsed.hostname
    try:
        literal = ipaddress.ip_address(host)
    except ValueError:
        literal = None
    if literal is not None:
        candidates = [literal]
    else:
        try:
            candidates = [ipaddress.ip_address(ai[4][0]) for ai in socket.getaddrinfo(host, None)]
        except (socket.gaierror, ValueError):
            candidates = []
    for ip in candidates:
        if _is_disallowed_ip(ip):
            raise ValueError(
                f"URL points at a non-public address ({host}); this install "
                f"only allows public destinations."
            )
    return url


def validate_internal_url_no_metadata(url: str) -> str:
    """Weaker sibling of :func:`validate_public_url` — allows private
    ranges (so admins can point Ollama at ``http://localhost:11434`` or
    an intra-cluster service DNS name) but still rejects cloud-metadata
    endpoints, which are the concrete SSRF prize an attacker actually
    wants.

    Use case: admin-only probe endpoints where the destination is
    legitimately expected to be inside the operator's network. The
    probe MUST NOT be used by non-admin users; this helper is not a
    substitute for the stronger :func:`validate_public_url` on
    user-supplied webhook URLs.

    Accepts http/https. Rejects file://, gopher://, and other exotic
    schemes that the ``requests`` library would happily follow.
    """
    if not url or not isinstance(url, str):
        raise ValueError("URL is required.")

    parsed = urlparse(url)
    if parsed.scheme not in ('http', 'https'):
        raise ValueError("URL must start with http:// or https://")

    host = parsed.hostname
    if not host:
        raise ValueError("URL has no hostname.")

    if host.lower().rstrip('.') in _CLOUD_METADATA_HOSTS:
        raise ValueError(
            f"URL points at a cloud metadata endpoint ({host}) — refused."
        )
    try:
        literal = ipaddress.ip_address(host)
    except ValueError:
        literal = None
    if literal is not None and _is_metadata_ip(literal):
        raise ValueError(
            f"URL points at a cloud metadata or link-local address ({host}) — refused."
        )

    # Also block hostnames that resolve to a metadata IP (e.g. a DNS
    # trick pointing my-ollama.example.com → 169.254.169.254).
    try:
        addrinfo = socket.getaddrinfo(host, None)
    except socket.gaierror:
        # Resolution failure is not a security issue — the actual
        # request will fail with the same error. Let it through.
        return url

    for ai in addrinfo:
        ip_str = ai[4][0]
        try:
            ip = ipaddress.ip_address(ip_str.split('%', 1)[0])
        except ValueError:
            continue
        if _is_metadata_ip(ip):
            raise ValueError(
                f"Hostname {host!r} resolves to metadata IP {ip_str} — refused."
            )

    return url


# A host name as Docker, Kubernetes and /etc/hosts write it: one or more
# labels of letters, digits, '-' and '_' (Compose service names may hold
# '_'), separated by dots. No dot is needed: "ollama" is a Compose service.
_HOST_LABEL = r'[A-Za-z0-9_](?:[A-Za-z0-9_-]{0,61}[A-Za-z0-9_])?'
_HOST_NAME = re.compile(rf'^{_HOST_LABEL}(?:\.{_HOST_LABEL})*\.?$')


def validate_service_url(url: str) -> str:
    """A URL the server calls on a service the operator runs (an AI provider
    such as Ollama), checked as :func:`validate_outbound_url` checks it.

    Django's URL check wants a dot in the host, so ``http://ollama:11434/v1``,
    the Compose service name of the quick start's own Ollama, was refused
    with "Enter a valid URL." (review week 27 Nov, track 1, finding 1).
    This accepts any host name, IPv4 or IPv6 address, with an optional port.
    """
    if not url or not isinstance(url, str):
        raise ValueError("URL is required.")
    if url != url.strip() or any(c.isspace() for c in url):
        raise ValueError("URL must not contain spaces.")
    parsed = urlparse(url)
    if parsed.scheme not in ('http', 'https'):
        raise ValueError("URL must start with http:// or https://")
    host = parsed.hostname
    if not host:
        raise ValueError("URL has no host name.")
    try:
        parsed.port
    except ValueError:
        raise ValueError("URL has an invalid port.") from None
    try:
        ipaddress.ip_address(host)
    except ValueError:
        if not _HOST_NAME.match(host) or len(host) > 253:
            raise ValueError(f"URL has an invalid host name ({host}).") from None
    return validate_outbound_url(url)
