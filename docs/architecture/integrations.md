# Integrations

This document describes the external APIs rmu-api-items consumes. It is intended for developers of the service and of the APIs it calls.

## Overview

The service owns the items but not the realms they belong to, so it asks rmu-api-core about them with synchronous REST calls. Every call carries the service token obtained from Keycloak with client credentials, not the token of the caller. Every call has a timeout of `RMU_HTTP_TIMEOUT_MS`: an API that does not answer in time is a `504` `upstream-timeout`, and one that fails a `502`. Access is never granted because rmu-api-core failed.

The client is `src/modules/items/infrastructure/api-clients/api.realm.adapter.ts`, behind the `RealmPort` of the module. It uses `shared/infrastructure/http/http-client.ts` and `shared/infrastructure/security/token.service.ts`.

## Consumed APIs

| API | Purpose | Owner | Contract |
| --- | --- | --- | --- |
| rmu-api-core | Whether a realm exists (`GET /realms/{id}`), when an item is created in it; and what a user may do in each realm (`GET /realms/access?userId=`), to read, list and change the items of a realm. | RMU Engine | `docs/apis/provided/rmu-api-core-v1.yaml` of rmu-api-core. |

The contract is not copied to `docs/apis/consumed/`.

The levels of a user on the realms are kept in memory for 30 seconds, so a list makes one call per user and not one per item. A share that is removed takes up to that long to count. Creating an item asks again, so a new share counts at once. Requests of an administrator make no call, and neither does reading one item of the global catalog.

## Consumers of this API

The RMU Engine frontends, and rmu-api-strategic, which reads items, materials and the trading and treasure tables with its service token.
