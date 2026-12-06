import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { ItemArmorDto } from './item-armor.dto.js';
import { ItemInfoDto } from './item-info.dto.js';
import { ItemShieldDto } from './item-shield.dto.js';
import { ItemFeaturesDto } from './item-features.dto.js';
import { ItemWeaponDto } from './item-weapon.dto.js';
import { ItemModifierDto } from './item-modifier.dto.js';
import { ITEM_CATEGORIES, type ItemCategory } from '../../../domain/value-objects/item-category.vo.js';
import { Item } from '../../../domain/aggregates/item.aggregate.js';
import { PaginationDto } from '../../../../shared/interfaces/http/dto/page.dto.js';
import type { ItemAccess } from '../../../domain/services/realm-child-access.js';
import type { ItemWithAccess } from '../../../application/cqrs/item-with-access.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';

@ApiSchema({ description: 'An item of the catalog: a type of weapon, armor, shield or other good, with what the caller can do with it.' })
export class ItemDto {
  @ApiProperty({ description: 'Identifier of the item', example: 'dagger' })
  id: string;

  @ApiProperty({ type: String, description: 'Name of the item; its identifier when it has none', required: false })
  name: string | null;

  @ApiProperty({ type: String, description: 'Realm the item belongs to; null for an item of the global catalog', required: false })
  realmId: string | null;

  @ApiProperty({
    type: String,
    description: 'Category of the item',
    enum: ITEM_CATEGORIES,
    example: 'weapon',
  })
  category!: ItemCategory;

  @ApiProperty({ description: 'Weapon data; null when the item is not a weapon' })
  weapon: ItemWeaponDto | null;

  @ApiProperty({ description: 'Armor data; null when the item is not an armor' })
  armor: ItemArmorDto | null;

  @ApiProperty({ description: 'Shield data; null when the item is not a shield' })
  shield: ItemShieldDto | null;

  @ApiProperty({
    type: ItemFeaturesDto,
    description: 'Data of what the item does or is, by block: container, light, poison, herb, gem, magic and others; null when it has none',
    required: false,
  })
  features: ItemFeaturesDto | null;

  @ApiProperty({ description: 'General data: cost, size, weight and rarity' })
  info: ItemInfoDto;

  @ApiProperty({ description: 'Modifiers the item gives to who carries it', required: false, isArray: true, type: () => ItemModifierDto })
  modifiers: ItemModifierDto[] | null;

  @ApiProperty({ type: String, description: 'Free text that describes the item', example: 'Some item description' })
  description: string | null;

  @ApiProperty({ type: String, description: 'Address of the image of the item', example: 'https://example.com/image.png', required: false })
  imageUrl: string | null;

  @ApiProperty({ description: 'Identifier of the user who created the item', example: 'user123' })
  owner: string;

  @ApiProperty({
    enum: ENTITY_SOURCES,
    description: 'Where the item comes from: system for the rulebooks, which only an administrator changes, or user',
    example: 'system',
  })
  entitySource: EntitySource;

  @ApiProperty({
    enum: ['manage', 'write', 'read'],
    description: 'What the caller can do with the item: read only reads it, write and manage also change and delete it',
    example: 'write',
  })
  access: ItemAccess;

  @ApiProperty({ description: 'Number that grows with every change; send it back in the PATCH to detect a concurrent change', example: 0 })
  version: number;

  static fromEntity(entity: Item, access: ItemAccess): ItemDto {
    const dto = new ItemDto();
    dto.id = entity.id;
    dto.version = entity.version;
    dto.name = entity.name ? entity.name : entity.id;
    dto.realmId = entity.realmId ? entity.realmId : null;
    dto.category = entity.category;
    dto.weapon = entity.weapon ? ItemWeaponDto.fromEntity(entity.weapon) : null;
    dto.armor = entity.armor ? ItemArmorDto.fromEntity(entity.armor) : null;
    dto.shield = entity.shield ? ItemShieldDto.fromEntity(entity.shield) : null;
    dto.features = ItemFeaturesDto.fromEntity(entity.features);
    dto.info = ItemInfoDto.fromEntity(entity.info);
    dto.modifiers = entity.modifiers ? entity.modifiers.map(m => ItemModifierDto.fromEntity(m)) : null;
    dto.description = entity.description;
    dto.imageUrl = entity.imageUrl;
    dto.owner = entity.owner;
    dto.entitySource = entity.entitySource;
    dto.access = access;
    return dto;
  }

  static fromResult(result: ItemWithAccess): ItemDto {
    return ItemDto.fromEntity(result.item, result.access);
  }
}

@ApiSchema({ description: 'A page of items.' })
export class ItemPageDto {
  @ApiProperty({ type: [ItemDto], description: 'Items of the page' })
  content!: ItemDto[];

  @ApiProperty({ type: PaginationDto, description: 'Where the page is in the whole result' })
  pagination!: PaginationDto;
}
