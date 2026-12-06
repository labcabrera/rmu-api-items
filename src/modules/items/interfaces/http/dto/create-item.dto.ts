import { ApiProperty, ApiPropertyOptional, ApiSchema } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsIn, IsNotEmpty, IsObject, IsOptional, IsString, Matches, ValidateNested } from 'class-validator';
import { ItemArmorDto } from './item-armor.dto.js';
import { ItemInfoDto } from './item-info.dto.js';
import { ItemShieldDto } from './item-shield.dto.js';
import { ItemFeaturesDto } from './item-features.dto.js';
import { ItemWeaponDto } from './item-weapon.dto.js';
import { ItemModifierDto } from './item-modifier.dto.js';
import { ITEM_CATEGORIES, type ItemCategory } from '../../../domain/value-objects/item-category.vo.js';
import { CreateItemCommand } from '../../../application/cqrs/commands/create-item.command.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';

/** The ids of core: letters, digits, dashes and underscores (UUIDs and the old slugs). */
export const REALM_ID_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;

@ApiSchema({ description: 'The data of a new item. Its category decides which of the weapon, armor and shield data it needs.' })
export class CreateItemDto {
  @ApiProperty({ description: 'Name of the item', example: 'Dagger', required: true })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    type: String,
    description:
      'Realm the item is created in, which the caller must write; without it the item goes to the global catalog, which only an administrator may do',
    required: false,
    example: 'lotr',
  })
  @IsString()
  // An id of core: it goes in the URL of the realm check, so no slashes or dots (F-items-17).
  @Matches(REALM_ID_PATTERN, { message: 'realmId must be an id: letters, digits, - and _' })
  @IsOptional()
  realmId: string | null;

  @ApiProperty({
    type: String,
    description: 'Category of the item',
    enum: ITEM_CATEGORIES,
    example: 'weapon',
  })
  @IsString()
  @IsNotEmpty()
  category: ItemCategory;

  @ApiProperty({ type: ItemWeaponDto, description: 'Weapon data, required when the category is weapon', required: false })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemWeaponDto)
  weapon: ItemWeaponDto | null;

  @ApiProperty({ type: ItemArmorDto, description: 'Armor data, required when the category is armor', required: false })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemArmorDto)
  armor: ItemArmorDto | null;

  @ApiProperty({ type: ItemShieldDto, description: 'Shield data, required when the category is shield', required: false })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemShieldDto)
  shield: ItemShieldDto | null;

  @ApiProperty({
    type: ItemFeaturesDto,
    description: 'Data of what the item does or is, by block: container, light, poison, herb, gem, magic and others',
    required: false,
  })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemFeaturesDto)
  features: ItemFeaturesDto | null;

  @ApiProperty({ type: ItemInfoDto, description: 'General data: cost, size, weight and rarity', required: true })
  @IsObject()
  @ValidateNested()
  @Type(() => ItemInfoDto)
  info: ItemInfoDto;

  @ApiProperty({
    description: 'Modifiers the item gives to who carries it, each one as its type requires',
    required: false,
    type: [ItemModifierDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ItemModifierDto)
  modifiers: ItemModifierDto[] | null;

  @ApiProperty({ type: String, description: 'Free text that describes the item', example: 'Some item description' })
  @IsString()
  @IsOptional()
  description: string | null;

  @ApiProperty({ type: String, description: 'Address of the image of the item', example: 'https://example.com/image.png', required: false })
  @IsString()
  @IsOptional()
  imageUrl: string | null;

  @ApiPropertyOptional({
    enum: ENTITY_SOURCES,
    description: 'Where the item comes from: system for the rulebooks, which only an administrator may send, or user; user when omitted',
    example: 'user',
  })
  @IsOptional()
  @IsIn(ENTITY_SOURCES)
  entitySource?: EntitySource;

  static toCommand(dto: CreateItemDto, userId: string, roles: string[]): CreateItemCommand {
    return new CreateItemCommand(
      dto.name,
      dto.realmId,
      dto.category,
      dto.weapon ? ItemWeaponDto.toEntity(dto.weapon) : null,
      dto.armor ? ItemArmorDto.toEntity(dto.armor) : null,
      dto.shield ? ItemShieldDto.toEntity(dto.shield) : null,
      dto.features ? ItemFeaturesDto.toEntity(dto.features) : null,
      ItemInfoDto.toEntity(dto.info),
      dto.modifiers ? dto.modifiers.map(m => ItemModifierDto.toEntity(m)) : null,
      dto.description,
      dto.imageUrl,
      userId,
      roles,
      dto.entitySource,
    );
  }
}
