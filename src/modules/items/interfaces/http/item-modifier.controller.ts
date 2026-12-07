import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { ItemModifierOption } from '../../domain/value-objects/item-modifier-option.vo.js';
import { ItemModifierOptionService } from '../../domain/services/item-modifier-option.service.js';
import { ItemModifierOptionDto } from './dto/item-modifier-option.dto.js';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';

@Controller('v1/item-modifiers')
@ApiTags('Item modifiers')
export class ItemModifierController {
  constructor(private readonly optionService: ItemModifierOptionService) {}

  @Get('options')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    operationId: 'getItemModifierOptions',
    summary: 'List what each modifier type needs',
    description:
      'Returns, for each type of item modifier, whether its value, its target and its specialization are required, optional or forbidden. It is public: it needs no token.',
  })
  @ApiOkResponse({ type: [ItemModifierOptionDto], description: 'The options of every type of modifier' })
  getModifiers(): ItemModifierOptionDto[] {
    const options: ItemModifierOption[] = this.optionService.getOptions();
    return options.map(o => ItemModifierOptionDto.fromEntity(o));
  }
}
