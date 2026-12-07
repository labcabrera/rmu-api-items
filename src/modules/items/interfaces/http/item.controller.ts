import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { ApiNoContentResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../shared/infrastructure/security/jwt-auth.guard.js';
import { ApiErrors } from '../../../shared/interfaces/http/api-errors.decorator.js';
import { ApiCreated } from '../../../shared/interfaces/http/created-location.js';
import type { AuthenticatedUser } from '../../../shared/interfaces/http/authenticated-request.js';
import { CurrentUser } from '../../../shared/interfaces/http/current-user.decorator.js';
import { GetItemQuery } from '../../application/cqrs/queries/get-item.query.js';
import { GetItemsQuery } from '../../application/cqrs/queries/get-items.query.js';
import type { ItemWithAccess } from '../../application/cqrs/item-with-access.js';
import { CreateItemDto } from './dto/create-item.dto.js';
import { ItemDto, ItemPageDto } from './dto/item.dto.js';
import { UpdateItemDto } from './dto/update-item.dto.js';
import { CreateItemCommand } from '../../application/cqrs/commands/create-item.command.js';
import { DeleteItemCommand } from '../../application/cqrs/commands/delete-item.command.js';
import { UpdateItemCommand } from '../../application/cqrs/commands/update-item.command.js';
import { AddItemModifierDto } from './dto/add-item-modifier.dto.js';
import { AddItemModifierCommand } from '../../application/cqrs/commands/add-item-modifier.command.js';
import { DeleteItemModifierCommand } from '../../application/cqrs/commands/delete-item-modifier.command.js';
import { CatalogPagedQueryDto } from '../../../shared/interfaces/http/dto/paged-rsql-query.js';
import { Page } from '../../../shared/application/pagination/page.js';

@UseGuards(JwtAuthGuard)
@Controller('v1/items')
@ApiTags('Items')
export class ItemController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get(':id')
  @ApiOperation({
    operationId: 'findItemById',
    summary: 'Get an item',
    description:
      'Returns an item with what the caller can do with it. An item of a realm is read by who reads the realm, and an item of the global catalog by every user.',
  })
  @ApiParam({ name: 'id', description: 'Identifier of the item' })
  @ApiOkResponse({ type: ItemDto, description: 'The item' })
  @ApiErrors({ 404: 'Item not found', 403: 'The caller does not read the realm of the item', 502: 'Core did not answer the realm access' })
  async findById(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const query = new GetItemQuery(id, user.id, user.roles);
    return ItemDto.fromResult(await this.queryBus.execute<GetItemQuery, ItemWithAccess>(query));
  }

  @Get('')
  @ApiOperation({
    operationId: 'findItems',
    summary: 'Search items',
    description:
      'Returns a page of the items the caller reads: the global catalog and the items of the realms they read. An administrator gets every item. The page takes up to 1000 items.',
  })
  @ApiOkResponse({ type: ItemPageDto, description: 'The page of items that match the search' })
  @ApiErrors({ 400: 'Invalid RSQL query', 502: 'Core did not answer the realm access' })
  // Spec 073: the global catalog and the items of the realms the caller reads (an admin lists everything).
  // Up to 1000: the item selector of rmu-mfe-strategic asks for pages of 250 (spec 020, decision 7).
  async find(@Query() dto: CatalogPagedQueryDto, @CurrentUser() user: AuthenticatedUser) {
    const query = new GetItemsQuery(dto.q, dto.page, dto.size, user.id, user.roles);
    const page = await this.queryBus.execute<GetItemsQuery, Page<ItemWithAccess>>(query);
    const mapped = page.content.map(result => ItemDto.fromResult(result));
    return new Page<ItemDto>(mapped, page.pagination.page, page.pagination.size, page.pagination.totalElements);
  }

  @Post('')
  @ApiOperation({
    operationId: 'createItem',
    summary: 'Create an item',
    description:
      'Creates an item in a realm the caller writes or, for an administrator, in the global catalog. The identifier of the item is its name in lower case with dashes, and it is unique in the whole catalog.',
  })
  @ApiCreated(ItemDto, 'The item created')
  @ApiErrors({
    400: 'Invalid data, a realm that does not exist, or a realm the user does not read (realm-not-readable)',
    403: 'Without rmu-user or rmu-admin, system source without rmu-admin (system-entity-admin-only), no realm without rmu-admin (global-entity-admin-only), or a realm the user only reads (realm-not-writable)',
    409: 'An item with the same identifier already exists (duplicate-key)',
    502: 'Core did not answer the realm check',
    504: 'Core did not answer the realm check in time',
  })
  async create(@Body() createItemDto: CreateItemDto, @CurrentUser() user: AuthenticatedUser) {
    const command = CreateItemDto.toCommand(createItemDto, user.id, user.roles);
    return ItemDto.fromResult(await this.commandBus.execute<CreateItemCommand, ItemWithAccess>(command));
  }

  @Patch(':id')
  @ApiOperation({
    operationId: 'updateItem',
    summary: 'Update an item',
    description:
      'Changes the fields sent and keeps the rest. A nested object that is sent replaces the stored one whole. A request that changes nothing stores nothing.',
  })
  @ApiParam({ name: 'id', description: 'Identifier of the item' })
  @ApiOkResponse({ type: ItemDto, description: 'The item after the change' })
  @ApiErrors({
    404: 'Item not found',
    400: 'Bad request, invalid data',
    403: 'Without write on the realm of the item, without rmu-admin on an item of the global catalog, or a system item without rmu-admin',
    409: 'The item changed since the version sent (version-conflict)',
  })
  async updateItem(@Param('id') id: string, @Body() updateItemDto: UpdateItemDto, @CurrentUser() user: AuthenticatedUser) {
    const command = UpdateItemDto.toCommand(id, updateItemDto, user.id, user.roles);
    return ItemDto.fromResult(await this.commandBus.execute<UpdateItemCommand, ItemWithAccess>(command));
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({
    operationId: 'deleteItem',
    summary: 'Delete an item',
    description: 'Deletes an item of a realm the caller writes or, for an administrator, any item.',
  })
  @ApiParam({ name: 'id', description: 'Identifier of the item' })
  @ApiNoContentResponse({ description: 'The item was deleted' })
  @ApiErrors({
    404: 'Item not found',
    403: 'Without write on the realm of the item, without rmu-admin on an item of the global catalog, or a system item without rmu-admin',
  })
  async delete(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    const command = new DeleteItemCommand(id, undefined, user.id, user.roles);
    await this.commandBus.execute(command);
  }

  @Post(':id/modifiers')
  @ApiOperation({
    operationId: 'addItemModifier',
    summary: 'Add a modifier to an item',
    description:
      'Adds a modifier to the item and gives it an identifier. The target and the value must follow what the type of the modifier requires or forbids.',
  })
  @ApiParam({ name: 'id', description: 'Identifier of the item' })
  @ApiCreated(ItemDto, 'The item with the new modifier', created => `items/${encodeURIComponent(created.params.id)}`)
  @ApiErrors({
    404: 'Item not found',
    400: 'Bad request, invalid data',
    403: 'Without write on the realm of the item, without rmu-admin on an item of the global catalog, or a system item without rmu-admin',
  })
  async addModifier(@Param('id') id: string, @Body() modifierDto: AddItemModifierDto, @CurrentUser() user: AuthenticatedUser) {
    const command = AddItemModifierDto.toCommand(id, modifierDto, user.id, user.roles);
    return ItemDto.fromResult(await this.commandBus.execute<AddItemModifierCommand, ItemWithAccess>(command));
  }

  @Delete(':id/modifiers/:modifierId')
  @ApiOperation({
    operationId: 'removeItemModifier',
    summary: 'Remove a modifier from an item',
    description: 'Removes one modifier of the item by its identifier and returns the item.',
  })
  @ApiParam({ name: 'id', description: 'Identifier of the item' })
  @ApiParam({ name: 'modifierId', description: 'Identifier of the modifier inside the item' })
  @ApiOkResponse({ type: ItemDto, description: 'The item without the modifier' })
  @ApiErrors({
    404: 'Item or modifier not found',
    403: 'Without write on the realm of the item, without rmu-admin on an item of the global catalog, or a system item without rmu-admin',
  })
  async removeModifier(@Param('id') id: string, @Param('modifierId') modifierId: string, @CurrentUser() user: AuthenticatedUser) {
    const command = new DeleteItemModifierCommand(id, modifierId, user.id, user.roles);
    return ItemDto.fromResult(await this.commandBus.execute<DeleteItemModifierCommand, ItemWithAccess>(command));
  }
}
