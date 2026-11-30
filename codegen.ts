import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  overwrite: true,
  schema: ["apps/api/src/schema.gql"],

  documents: ["packages/ui/src/graphql/operations/**/*.graphql"],

  generates: {
    "packages/ui/src/generated/v2/graphql.ts": {
      plugins: [
        "typescript",
        "typescript-operations",
        "typescript-react-query",
      ],
      config: {
        skipTypename: false,
        enumsAsTypes: true,
        scalars: {
          SchoolId: "string",
          DateTime: "Date",
          Date: "Date",
        },
        reactQueryVersion: 5,
        addInfiniteQuery: true,
        fetcher: {
          func: "@stackschool/contracts#fetcher",
        },
        exposeQueryKeys: true,
        exposeFetcher: true,
      },
    },
  },
};

export default config;
