# Messaging

This document describes the Kafka topics rmu-api-items produces and consumes. It is intended for developers of the service and of the services that exchange events with it.

## Overview

The service publishes an event whenever an item is created, changed or deleted, and reads the deletion of a realm from rmu-api-core to delete the items of that realm. There is no AsyncAPI contract for these topics yet.

Every event is JSON with the same envelope: `eventType`, `eventVersion`, `eventTime`, `producer` (the value of `RMU_KAFKA_CLIENT_ID`) and `data` with the state of the item.

## Produced topics

Topic names are `internal.rmu-items.<aggregate>.<event>.v1`.

| Topic | Key | Schema | Contract |
| --- | --- | --- | --- |
| `internal.rmu-items.item.created.v1` | None | JSON, the item | None |
| `internal.rmu-items.item.updated.v1` | None | JSON, the item | None |
| `internal.rmu-items.item.deleted.v1` | None | JSON, the item | None |

Adding or removing a modifier publishes `item.updated`. A `PATCH` that changes nothing publishes nothing.

## Consumed topics

The consumer group is the value of `RMU_KAFKA_CONSUMER_GROUP_ID`, `rmu-api-items-consumer` in the example files.

| Topic | Consumer group | Schema | Purpose |
| --- | --- | --- | --- |
| `internal.rmu-core.realm.deleted.v1` | `rmu-api-items-consumer` | JSON | Deletes the items of the deleted realm, and publishes `item.deleted` for each one. |

## Delivery and ordering

Messages have no key. The producer chooses the partition itself, from a hash of the item id over `RMU_KAFKA_DEFAULT_PARTITIONS`, so the events of one item keep their order.

Events are published after the change is saved, outside any transaction. A publication that fails is logged and the request succeeds, so a consumer can miss an event.

## Error handling

The service defines no dead letter topics and no retry topics. The consumer logs a failure with the id of the realm and does not throw it again, so a permanent error cannot block the partition. Deleting the items of a realm can be repeated: a second delivery finds no item left and publishes nothing.
