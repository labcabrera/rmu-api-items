import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import {
  MATERIAL_GROUPS,
  MATERIAL_USES,
  type Material,
  type MaterialGroup,
  type MaterialUse,
} from '../../../domain/value-objects/material.vo.js';

@ApiSchema({ description: 'The cost of a material, in gold: an amount added to the price of the base item, or a multiplier of it.' })
export class MaterialCostDto {
  @ApiProperty({ type: Number, nullable: true, description: 'Gold added to the price of the base item' })
  add: number | null;

  @ApiProperty({ type: Number, nullable: true, description: 'Multiplier of the price of the base item' })
  multiplier: number | null;
}

@ApiSchema({ description: 'A superior material an item can be made of, with what it changes in the item.' })
export class MaterialDto {
  @ApiProperty({ description: 'Identifier of the material', example: 'e2e-steel' })
  id: string;

  @ApiProperty({ description: 'Family of the material', type: String, enum: MATERIAL_GROUPS })
  group: MaterialGroup;

  @ApiProperty({ description: 'Modifier to the strength of the item in its breakage checks' })
  durability: number;

  @ApiProperty({
    type: Number,
    nullable: true,
    description:
      'Modifier to the maneuver that crafts the item, and the same percent less time to make it; null when it follows a rule of its own',
  })
  workability: number | null;

  @ApiProperty({ description: 'Bonus of the item: to its offensive or defensive bonus, its shield bonus or its range increment' })
  bonus: number;

  @ApiProperty({ type: Number, nullable: true, description: 'Bonus of a blunt weapon, when it differs' })
  bluntBonus: number | null;

  @ApiProperty({ type: Number, nullable: true, description: 'Bonus when it replaces metal, when it differs' })
  metalBonus: number | null;

  @ApiProperty({ description: 'Cost of the material', type: MaterialCostDto })
  cost: MaterialCostDto;

  @ApiProperty({ type: Number, nullable: true, description: 'Cost of a pound of the material, in gold' })
  costPerPound: number | null;

  @ApiProperty({ type: Number, nullable: true, description: 'Density of the material, in pounds per cubic foot' })
  density: number | null;

  @ApiProperty({ description: 'Whether the material is magical' })
  magical: boolean;

  @ApiProperty({ description: 'Whether the material is an alloy' })
  alloy: boolean;

  @ApiProperty({ type: String, nullable: true, description: 'Difficulty of the maneuver that makes the alloy' })
  alloyDifficulty: string | null;

  @ApiProperty({ type: Number, nullable: true, description: 'Weight of an armor of this material, as a fraction of the usual one' })
  armorWeightMultiplier: number | null;

  @ApiProperty({ description: 'Kinds of item the material can be used for', type: [String], enum: MATERIAL_USES })
  uses: MaterialUse[];

  static fromEntity(entity: Material): MaterialDto {
    return Object.assign(new MaterialDto(), entity);
  }
}
