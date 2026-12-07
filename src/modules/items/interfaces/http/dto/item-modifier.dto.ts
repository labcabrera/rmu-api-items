import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { IsIn, IsNumber, IsOptional, IsString } from 'class-validator';
import { ITEM_MODIFIER_TYPES, type ItemModifierType } from '../../../domain/value-objects/item-modifier-type.vo.js';
import { ItemModifier } from '../../../domain/value-objects/item-modifier.vo.js';

@ApiSchema({ description: 'A modifier an item gives to who carries it.' })
export class ItemModifierDto {
  @ApiProperty({ description: 'Identifier of the modifier inside the item', example: 'sharpness' })
  @IsString()
  id!: string;

  @ApiProperty({ type: String, enum: ITEM_MODIFIER_TYPES, description: 'Type of the modifier', example: 'bonus' })
  @IsIn(ITEM_MODIFIER_TYPES)
  type!: ItemModifierType;

  @ApiProperty({
    type: String,
    description: 'What the modifier applies to, such as a skill, a material or a type of creature, when its type takes one',
    required: false,
  })
  @IsString()
  @IsOptional()
  modifier: string | undefined;

  @ApiProperty({ type: Number, description: 'Amount of the modifier, when its type takes one', required: false })
  @IsNumber()
  @IsOptional()
  value: number | undefined;

  static toEntity(dto: ItemModifierDto): ItemModifier {
    return new ItemModifier(dto.id, dto.type, dto.modifier ?? null, dto.value ?? null);
  }

  static fromEntity(entity: ItemModifier): ItemModifierDto {
    const dto = new ItemModifierDto();
    dto.id = entity.id;
    dto.type = entity.type;
    dto.modifier = entity.modifier ?? undefined;
    dto.value = entity.value ?? undefined;
    return dto;
  }
}
