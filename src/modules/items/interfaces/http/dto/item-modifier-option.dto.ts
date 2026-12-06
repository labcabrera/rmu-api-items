import { ItemModifierOption, type OptionType } from '../../../domain/value-objects/item-modifier-option.vo.js';
import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { ITEM_MODIFIER_TYPES, type ItemModifierType } from '../../../domain/value-objects/item-modifier-type.vo.js';

const OPTION_TYPES = ['required', 'optional', 'forbidden'];

@ApiSchema({
  description:
    'What a type of item modifier needs: whether its value, its target and its specialization are required, optional or forbidden.',
})
export class ItemModifierOptionDto {
  @ApiProperty({ description: 'Type of modifier the option describes', type: String, enum: ITEM_MODIFIER_TYPES, example: 'skill-bonus' })
  modifierType: ItemModifierType;

  @ApiProperty({
    type: String,
    nullable: true,
    description: 'Where the target is chosen from, such as the skills or an enumeration; null when the type has no target',
    example: '@skill',
  })
  selectorType: string | null;

  @ApiProperty({ type: String, enum: OPTION_TYPES, description: 'Whether the value is required, optional or forbidden' })
  value: OptionType;

  @ApiProperty({ type: String, enum: OPTION_TYPES, description: 'Whether the target is required, optional or forbidden' })
  modifier: OptionType;

  @ApiProperty({ type: String, enum: OPTION_TYPES, description: 'Whether the specialization is required, optional or forbidden' })
  specialization: OptionType;

  static fromEntity(entity: ItemModifierOption): ItemModifierOptionDto {
    const dto = new ItemModifierOptionDto();
    dto.modifierType = entity.modifierType;
    dto.selectorType = entity.selectorType;
    dto.value = entity.value;
    dto.modifier = entity.modifier;
    dto.specialization = entity.specialization;
    return dto;
  }
}
