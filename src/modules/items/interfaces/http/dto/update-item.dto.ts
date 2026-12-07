import { ApiProperty, ApiPropertyOptional, ApiSchema } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsIn, IsInt, IsNotEmpty, IsObject, IsOptional, IsString, Min, ValidateNested } from 'class-validator';
import { UpdateItemCommand } from '../../../application/cqrs/commands/update-item.command.js';
import { ItemArmorDto } from './item-armor.dto.js';
import { ItemInfoDto } from './item-info.dto.js';
import { ItemModifierDto } from './item-modifier.dto.js';
import { ItemShieldDto } from './item-shield.dto.js';
import { ItemFeaturesDto } from './item-features.dto.js';
import { ItemWeaponDto } from './item-weapon.dto.js';
import { ENTITY_SOURCES, type EntitySource } from '../../../../shared/domain/entities/entity-source.js';

/**
 * A partial change: absent (or null) objects keep their stored value. The nested objects are validated as in the
 * creation and replace the stored ones whole (F-items-09, F-items-13). rmu-mfe-items sends the whole item it read, with
 * null for the data of the other categories.
 */
@ApiSchema({
  description: 'The changes to an item. A field that is missing keeps its value, and an object that is sent replaces the stored one whole.',
})
export class UpdateItemDto {
  @ApiProperty({ type: String, description: 'New name of the item', required: false })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  name: string | undefined;

  @ApiProperty({ type: ItemWeaponDto, description: 'New weapon data, only for a weapon', required: false })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemWeaponDto)
  weapon: ItemWeaponDto | undefined;

  @ApiProperty({ type: ItemArmorDto, description: 'New armor data, only for an armor', required: false })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemArmorDto)
  armor: ItemArmorDto | undefined;

  @ApiProperty({ type: ItemShieldDto, description: 'New shield data, only for a shield', required: false })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemShieldDto)
  shield: ItemShieldDto | undefined;

  @ApiProperty({
    type: ItemFeaturesDto,
    description: 'New data of what the item does or is, by block; null removes it',
    required: false,
  })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemFeaturesDto)
  features: ItemFeaturesDto | null | undefined;

  @ApiProperty({ type: ItemInfoDto, description: 'New general data: cost, size, weight and rarity', required: false })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemInfoDto)
  info: ItemInfoDto | undefined;

  @ApiProperty({ description: 'New list of modifiers, which replaces the stored one', required: false, type: [ItemModifierDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ItemModifierDto)
  modifiers: ItemModifierDto[] | undefined;

  @ApiProperty({ type: String, description: 'New free text that describes the item', example: 'Some description.' })
  @IsString()
  @IsOptional()
  description: string | undefined;

  @ApiProperty({
    type: String,
    description: 'New address of the image of the item',
    example: 'https://example.com/image.png',
    required: false,
  })
  @IsString()
  @IsOptional()
  imageUrl: string | undefined;

  @ApiPropertyOptional({
    description: 'Version the client read; when the stored one is different the change is rejected with 409',
    example: 3,
  })
  @IsInt()
  @Min(0)
  @IsOptional()
  version?: number;

  @ApiPropertyOptional({
    enum: ENTITY_SOURCES,
    description: 'New source of the item; only an administrator may send system',
    example: 'user',
  })
  @IsOptional()
  @IsIn(ENTITY_SOURCES)
  entitySource?: EntitySource;

  static toCommand(itemId: string, dto: UpdateItemDto, userId: string, roles: string[]): UpdateItemCommand {
    return new UpdateItemCommand(
      itemId,
      dto.name ?? undefined,
      dto.weapon ? ItemWeaponDto.toEntity(dto.weapon) : undefined,
      dto.armor ? ItemArmorDto.toEntity(dto.armor) : undefined,
      dto.shield ? ItemShieldDto.toEntity(dto.shield) : undefined,
      dto.features === undefined ? undefined : dto.features ? ItemFeaturesDto.toEntity(dto.features) : null,
      dto.info ? ItemInfoDto.toEntity(dto.info) : undefined,
      dto.modifiers ? dto.modifiers.map(m => ItemModifierDto.toEntity(m)) : undefined,
      dto.description,
      dto.imageUrl,
      userId,
      roles,
      dto.version,
      dto.entitySource,
    );
  }
}
