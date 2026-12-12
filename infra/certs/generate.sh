#!/usr/bin/env bash
# Generate the internal gRPC CA, server certs (auth, cms) and the gateway
# client cert. Dev/CI helper only: production keeps these in secrets and never
# ships the CA key to a container.
#
# Usage: generate.sh <output-dir>
set -euo pipefail

out=${1:?usage: generate.sh <output-dir>}
days=${CERT_DAYS:-825}
mkdir -p "$out"

openssl req -x509 -newkey rsa:2048 -nodes \
  -keyout "$out/ca.key" -out "$out/ca.crt" \
  -days "$days" -subj "/CN=kvads-internal-ca" 2>/dev/null

issue() {
  local name=$1 san=$2
  openssl req -newkey rsa:2048 -nodes \
    -keyout "$out/$name.key" -out "$out/$name.csr" \
    -subj "/CN=$name" 2>/dev/null
  # shellcheck disable=SC2086
  openssl x509 -req -in "$out/$name.csr" \
    -CA "$out/ca.crt" -CAkey "$out/ca.key" -CAcreateserial \
    -out "$out/$name.crt" -days "$days" \
    -extfile <(printf 'subjectAltName=%s\n' "$san") 2>/dev/null
  rm -f "$out/$name.csr"
}

issue auth "DNS:auth,DNS:localhost,IP:127.0.0.1"
issue cms "DNS:cms,DNS:localhost,IP:127.0.0.1"
issue client "DNS:api-gateway"

chmod 600 "$out"/*.key
echo "certs written to $out (CA key stays here; never copy it into an image)"
