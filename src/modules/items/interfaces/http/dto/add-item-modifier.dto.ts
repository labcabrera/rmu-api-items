import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { IsString, IsOptional, IsNumber, IsIn } from 'class-validator';
import { AddItemModifierCommand } from '../../../application/cqrs/commands/add-item-modifier.command.js';
import { ITEM_MODIFIER_TYPES, type ItemModifierType } from '../../../domain/value-objects/item-modifier-type.vo.js';

@ApiSchema({ description: 'A modifier to add to an item. The type decides whether the target and the value are required or forbidden.' })
export class AddItemModifierDto {
  @ApiProperty({ type: String, enum: ITEM_MODIFIER_TYPES, description: 'Type of the modifier', example: 'bonus' })
  @IsIn(ITEM_MODIFIER_TYPES)
  type!: ItemModifierType;

  @ApiProperty({
    type: String,
    description: 'What the modifier applies to, such as a skill, a material or a type of creature, when its type takes one',
    required: false,
    example: 'animals',
  })
  @IsString()
  @IsOptional()
  modifier: string | undefined;

  @ApiProperty({ type: Number, description: 'Amount of the modifier, when its type takes one', required: false, example: 15 })
  @IsNumber()
  @IsOptional()
  value: number | undefined;

  static toCommand(itemId: string, dto: AddItemModifierDto, userId: string, roles: string[]): AddItemModifierCommand {
    return new AddItemModifierCommand(itemId, dto.type, dto.modifier, dto.value, userId, roles);
  }
}
