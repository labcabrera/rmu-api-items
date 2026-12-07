import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNumber, IsObject, IsOptional, IsBoolean, IsIn, IsInt, Min, ValidateNested } from 'class-validator';
import type { ItemCost } from '../../../domain/value-objects/item-cost.vo.js';
import type { ItemInfo } from '../../../domain/value-objects/item-info.vo.js';
import { ITEM_RARITIES, type ItemRarity } from '../../../domain/value-objects/item-rarity.vo.js';

/**
 * The cost range. Each bound is optional: the item form of rmu-mfe-items sends the bounds the user filled in (spec 021,
 * decision 6).
 */
@ApiSchema({ description: 'The range of the cost of an item, in gold. Each bound is optional.' })
export class ItemCostDto {
  @ApiProperty({ description: 'Lowest cost, in gold', type: Number, required: false, example: 1 })
  @IsOptional()
  @IsNumber()
  min: number;

  @ApiProperty({ description: 'Usual cost, in gold', type: Number, required: false, example: 2 })
  @IsOptional()
  @IsNumber()
  average: number;

  @ApiProperty({ description: 'Highest cost, in gold', type: Number, required: false, example: 3 })
  @IsOptional()
  @IsNumber()
  max: number;

  static toEntity(dto: ItemCostDto): ItemCost {
    return {
      min: dto.min,
      average: dto.average,
      max: dto.max,
    };
  }
}

@ApiSchema({ description: 'The general data of an item, whatever its category.' })
export class ItemInfoDto {
  @ApiProperty({ description: 'Range of the cost of the item; null when it has no fixed cost', type: ItemCostDto, required: false })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemCostDto)
  cost: ItemCostDto | null;

  @ApiProperty({ description: 'Length of the item, in feet', type: Number, required: false })
  @IsOptional()
  @IsNumber()
  length: number | null;

  @ApiProperty({ description: 'Weight of the item, in pounds', type: Number, required: false })
  @IsOptional()
  @IsNumber()
  weight: number | null;

  @ApiProperty({ description: 'Strength of the item, which its breakage checks use', type: Number, required: false })
  @IsOptional()
  @IsNumber()
  strength: number | null;

  @ApiProperty({ description: 'Hours of work to make the item', type: Number, required: false })
  @IsOptional()
  @IsNumber()
  productionHours: number | null;

  // stackable, rarity and unique are required by the stored item: without them the write failed with a 500.
  @ApiProperty({ description: 'Whether several units are carried as one stack', type: Boolean, example: false })
  @IsBoolean()
  stackable: boolean;

  @ApiProperty({ description: 'How hard the item is to find', type: String, enum: ITEM_RARITIES, example: 'common' })
  @IsIn(ITEM_RARITIES)
  rarity: ItemRarity;

  @ApiProperty({ description: 'Whether the item is one of a kind', type: Boolean, example: false })
  @IsBoolean()
  unique: boolean;

  @ApiProperty({
    type: Number,
    description: 'Units of the lot the item is sold in, such as 20 arrows; the cost and the weight are per unit',
    required: false,
    example: 20,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  lotSize?: number | null;

  static fromEntity(entity: ItemInfo): ItemInfoDto {
    const dto = new ItemInfoDto();
    dto.cost = entity.cost;
    dto.length = entity.length;
    dto.productionHours = entity.productionHours;
    dto.strength = entity.strength;
    dto.weight = entity.weight;
    dto.stackable = entity.stackable;
    dto.rarity = entity.rarity;
    dto.unique = entity.unique;
    if (entity.lotSize) dto.lotSize = entity.lotSize;
    return dto;
  }

  static toEntity(dto: ItemInfoDto): ItemInfo {
    return {
      cost: dto.cost ? ItemCostDto.toEntity(dto.cost) : null,
      length: dto.length,
      weight: dto.weight,
      strength: dto.strength,
      productionHours: dto.productionHours,
      stackable: dto.stackable,
      rarity: dto.rarity,
      unique: dto.unique,
      ...(dto.lotSize ? { lotSize: dto.lotSize } : {}),
    };
  }
}
