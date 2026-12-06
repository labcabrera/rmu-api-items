import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, type OpenAPIObject, SwaggerModule } from '@nestjs/swagger';
import type { Request, Response } from 'express';

/** What the API is for and how it behaves, as the first thing a reader of the contract sees (Markdown). */
const DESCRIPTION = `
The Items API holds the item catalog of RMU Engine: the weapons, armor, shields and other goods a character can own,
with what the game needs from each one. RMU Engine is an online assistant for the Rolemaster Unified role-playing
game: a fan project, not affiliated with Iron Crown Enterprises.

## What it offers

- **Items**: the catalog. An item has a category, its cost, weight and other general data, the data of its category
  (weapon, armor or shield), its magic and material features, and the modifiers it gives to who carries it.
- **Item modifiers**: what each type of modifier needs, so a client can build the form to add one.
- **Materials**: the superior materials an item can be made of.
- **Trading tables**: the reference tables to buy and sell goods.
- **Treasure tables**: the reference tables to generate a random treasure.

The realms belong to the Core API, which this one asks who can read and write each of them.

## Access

Every operation needs an access token of the RMU realm of Keycloak, except \`GET /v1/item-modifiers/options\`, which
is public. An item without a realm is part of the global catalog: every user reads it and only administrators
(\`rmu-admin\`) change it. An item of a realm follows the realm: who reads the realm reads the item, and who writes the
realm creates, changes and deletes its items. Items that come from the rulebooks (\`entitySource: system\`) are
changed only by administrators. The materials and the trading tables need the \`rmu-core-law\` group, and the treasure
tables the \`rmu-treasure-law\` group.

## Conventions

- **Search**: the item collection takes \`q\`, an RSQL expression (\`==\`, \`!=\`, \`<\`, \`<=\`, \`>\`, \`>=\`, \`=in=\`,
  \`=out=\`, \`=re=\` for a case-insensitive contains; \`;\` is and, \`,\` is or).
- **Paging**: \`page\` and \`size\`, up to 1000 items, as the clients load the catalog in large pages.
- **Errors**: \`{ statusCode, error, code, message, timestamp, path }\`. \`code\` is stable and meant for clients.
- **Concurrent changes**: an item carries a \`version\`. A \`PATCH\` may send the one it read, and gets 409
  \`version-conflict\` when the item has changed since.
- **Request limit**: requests are limited per client address, and answer 429 with \`Retry-After\` beyond the limit.
`.trim();

/** The tags of the operations, each with the resource it groups. */
const TAGS: Record<string, string> = {
  Items: 'The item catalog: weapons, armor, shields and other goods, and the modifiers each item gives.',
  'Item modifiers': 'What each type of item modifier needs.',
  Materials: 'Superior materials an item can be made of.',
  'Trading tables': 'Reference tables to buy and sell goods.',
  'Treasure tables': 'Reference tables to generate a random treasure.',
};

/** The paths that answer without a token, documented without `security`. */
const PUBLIC_PATHS = ['/v1/item-modifiers/options'];

/** Identifier of the contract: the name of its file under docs/apis/provided. */
export const OPENAPI_ID = 'rmu-api-items-v1';

/**
 * The OpenAPI document of the API, from its controllers and DTOs. The Swagger UI serves it and `pnpm openapi:export`
 * writes it to docs/apis/provided, so both come from here. It takes the Keycloak address as an argument because the
 * export reads the modules without starting them, and has no ConfigService.
 */
export function buildOpenApiDocument(app: INestApplication, iam: { uri: string; realm: string }): OpenAPIObject {
  const oidcUri = `${iam.uri}/realms/${iam.realm}/protocol/openid-connect`;
  const openApiConfig = new DocumentBuilder()
    .setTitle('RMU Items API')
    .setDescription(DESCRIPTION)
    .setOpenAPIVersion('3.1.0')
    // Version of the contract, not of the service: it changes when the published contract does.
    .setVersion('1.0.0')
    .setLicense('GPL-3.0', 'https://www.gnu.org/licenses/gpl-3.0.html')
    .addExtension('x-api-id', OPENAPI_ID, 'info')
    .addExtension('x-audience', 'internal', 'info')
    .addExtension('x-owner-team', 'rmu-engine', 'info')
    .addExtension('x-lifecycle', 'beta', 'info')
    .setExternalDoc('Project documentation', 'https://github.com/labcabrera/rmu-api-items/tree/master/docs')
    .addOAuth2(
      {
        type: 'oauth2',
        flows: {
          authorizationCode: {
            authorizationUrl: `${oidcUri}/auth`,
            tokenUrl: `${oidcUri}/token`,
            scopes: {
              read: 'Read',
              write: 'Write',
            },
          },
        },
      },
      'oauth2',
    )
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
      'access-token',
    )
    .build();
  // Every tag the controllers use, with what its resource is.
  openApiConfig.tags = Object.entries(TAGS).map(([name, description]) => ({ name, description }));
  // The tags are the ones each operation declares, not the name of its controller.
  const document = SwaggerModule.createDocument(app, openApiConfig, { autoTagControllers: false });
  // DocumentBuilder.setContact() always writes an email: the contact has none.
  document.info.contact = { name: 'RMU Engine (Luis Cabrera)', url: 'https://github.com/labcabrera/rmu-api-items/issues' };
  // Every operation needs a token except the public paths. The health check, also public, is not part of the contract.
  for (const [path, methods] of Object.entries(document.paths)) {
    if (PUBLIC_PATHS.includes(path)) continue;
    for (const operation of Object.values(methods as Record<string, unknown>)) {
      if (operation && typeof operation === 'object' && 'responses' in operation) {
        (operation as { security?: Record<string, string[]>[] }).security = [{ oauth2: [], 'access-token': [] }];
      }
    }
  }
  moveParameterExamples(document);
  return document;
}

/**
 * The examples of a query DTO belong to the schema of its parameter, as a list (OpenAPI 3.1, where `example` is
 * deprecated in a schema). @nestjs/swagger writes that list on the parameter itself, where only a map is valid, and
 * the `example` of @ApiQuery inside the schema.
 */
function moveParameterExamples(document: OpenAPIObject) {
  type Parameter = { examples?: unknown; schema?: { example?: unknown; examples?: unknown[] } };
  for (const methods of Object.values(document.paths)) {
    for (const operation of Object.values(methods as Record<string, { parameters?: Parameter[] }>)) {
      for (const parameter of operation?.parameters ?? []) {
        if (!parameter.schema) continue;
        if (Array.isArray(parameter.examples)) {
          parameter.schema.examples = parameter.examples;
          delete parameter.examples;
        }
        if (parameter.schema.example !== undefined) {
          parameter.schema.examples = [parameter.schema.example];
          delete parameter.schema.example;
        }
      }
    }
  }
}

export function configureOpenApi(app: INestApplication) {
  const config = app.get(ConfigService);
  const document = buildOpenApiDocument(app, {
    uri: config.get<string>('RMU_IAM_URI')!,
    realm: config.get<string>('RMU_IAM_REALM')!,
  });
  SwaggerModule.setup('api-docs', app, document, {
    swaggerOptions: {
      urls: [
        {
          url: '/api-spec',
          name: 'OpenAPI Specification',
        },
      ],
    },
  });
  app.use('/api-spec', (_req: Request, res: Response) => {
    res.json(document);
  });
}
