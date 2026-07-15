#!/usr/bin/env python3
"""Apply stale-ref fix to libs/gql query helpers (bug #4 from KNOWN_ISSUES.md).

Removes:
    if (error) {
      console.error("Error in <FN>", error);
      throw new GraphQLError(error.message);
    }
Transforms:
    if (!loading && data) {
      return data.<FIELD>;
    }
into:
    if (data) {
      return data.<FIELD>;
    }

These are vestigial refs from the old useQuery() React hook pattern. After
client.query() migrated from useQuery(), the destructure only kept `data`,
but the `if (error)` and `if (!loading && data)` guards were left behind
and now reference undefined variables.
"""
from __future__ import annotations
import re
import sys
from pathlib import Path

QUERY_FILES = [
    "libs/gql/src/api/cms/plan/queries/getPlansByChannelId.ts",
    "libs/gql/src/api/cms/plan/queries/getPlanById.ts",
    "libs/gql/src/api/cms/publication/queries/getPublicationById.ts",
    "libs/gql/src/api/cms/publication/queries/getPublicationsByPlanId.ts",
    "libs/gql/src/api/telegram/channel/queries/getTelegramChannelsByAccount.ts",
    "libs/gql/src/api/telegram/channel/queries/getTelegramChannelById.ts",
    "libs/gql/src/api/telegram/channel/queries/getTelegramChannelsCountByAccount.ts",
    "libs/gql/src/api/telegram/app/queries/getTelegramAppAdminedPublicChannelsById.ts",
    "libs/gql/src/api/telegram/app/queries/getTelegramAppsCountByAccount.ts",
    "libs/gql/src/api/telegram/app/queries/getTelegramAppsByAccount.ts",
    "libs/gql/src/api/telegram/app/queries/getTelegramAppById.ts",
    "libs/gql/src/api/auth/member/queries/getMember.ts",
    "libs/gql/src/api/auth/member/queries/listMembersByOrgId.ts",
    "libs/gql/src/api/auth/team/queries/getTeamsByOrgId.ts",
    "libs/gql/src/api/auth/organization/queries/getOrganization.ts",
    "libs/gql/src/api/auth/organization/queries/getOrganizations.ts",
    "libs/gql/src/api/auth/invitation/queries/listInvitationsByOrgId.ts",
    "libs/gql/src/api/auth/invitation/queries/getInvitationByToken.ts",
    "libs/gql/src/api/auth/custom-role/queries/listRolesByOrgId.ts",
]

# Matches:    if (error) {\n      console.error("Error in <FN>", error);\n      throw new GraphQLError(error.message);\n    }\n
ERROR_BLOCK = re.compile(
    r'    if \(error\) \{\n'
    r'      console\.error\("Error in [^"]+", error\);\n'
    r'      throw new GraphQLError\(error\.message\);\n'
    r'    \}\n'
)
# Replace if (!loading && data) with if (data)
LOADING_DATA = 'if (!loading && data) {'
DATA_GUARD = 'if (data) {'

ROOT = Path(__file__).resolve().parent.parent  # repo root when run from scripts/

def fix_one(rel_path: str) -> tuple[int, int]:
    p = ROOT / rel_path
    src = p.read_text(encoding='utf-8')
    new = ERROR_BLOCK.sub('', src)
    new = new.replace(LOADING_DATA, DATA_GUARD)
    if new == src:
        print(f'  [skip] {rel_path}: no changes')
        return 0, 0
    p.write_text(new, encoding='utf-8')
    error_removed = src.count('if (error)') - new.count('if (error)')
    loading_replaced = src.count(LOADING_DATA) - new.count(LOADING_DATA)
    return error_removed, loading_replaced

def main() -> int:
    total_err = 0
    total_load = 0
    for f in QUERY_FILES:
        e, l = fix_one(f)
        total_err += e
        total_load += l
    print(f'\nTOTAL: removed {total_err} if(error) block(s), replaced {total_load} if(!loading&&data) -> if(data)')
    return 0 if (total_err == len(QUERY_FILES) and total_load == len(QUERY_FILES)) else 1

if __name__ == '__main__':
    sys.exit(main())