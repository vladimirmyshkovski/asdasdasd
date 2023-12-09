#!/bin/bash

### Note -- $folder_id, $access_token, and $filename should be set

set -euo pipefail

base64var() {
    printf "$1" | base64stream
}

base64stream() {
    base64
}

key_json_file="$1"
scope="$2"
valid_for_sec="${3:-3600}"
private_key=$(jq -r .private_key $key_json_file)
sa_email=$(jq -r .client_email $key_json_file)

header='{"alg":"RS256","typ":"JWT"}'
claim=$(cat <<EOF | jq -c .
  {
    "iss": "$sa_email",
    "scope": "https://www.googleapis.com/auth/drive",
    "aud": "https://oauth2.googleapis.com/token",
    "exp": $(($(date +%s) + $valid_for_sec)),
    "iat": $(date +%s)
  }
EOF
)
request_body="$(base64var "$header").$(base64var "$claim")"
signature=$(openssl dgst -sha256 -sign <(echo "$private_key") <(printf "$request_body") | base64stream)


key_json_file="$1"
scope="$2"

jwt_token=$(./create-jwt-token.sh "$key_json_file" "$scope")

access_token=$(curl -s -X POST https://oauth2.googleapis.com/token \
    --data-urlencode 'grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer' \
    --data-urlencode "assertion=$jwt_token" \
    | jq -r .access_token)

curl 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart' \
    -X POST  \
    -H "Authorization: Bearer $access_token" \
    -F 'metadata={"name": "'"$filename"'","parents":["'"$folder_id"'"]};type=application/json' \
    -F "file=@$filename"