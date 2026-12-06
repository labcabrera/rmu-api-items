import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { IsNumber, IsNotEmpty } from 'class-validator';
import { ItemWeaponRange } from '../../../domain/value-objects/item-weapon-range.vo.js';

@ApiSchema({ description: 'A range band of a ranged or thrown attack.' })
export class ItemWeaponRangeDto {
  @ApiProperty({ description: 'Distance the band starts at, in feet', example: 9.9 })
  @IsNumber()
  @IsNotEmpty()
  from: number;

  @ApiProperty({ description: 'Distance the band ends at, in feet', example: 20.0 })
  @IsNumber()
  @IsNotEmpty()
  to: number;

  @ApiProperty({ description: 'Modifier to the attack inside the band; negative for a penalty', example: -20 })
  @IsNumber()
  @IsNotEmpty()
  bonus: number;

  static fromEntity(entity: ItemWeaponRange): ItemWeaponRangeDto {
    const dto = new ItemWeaponRangeDto();
    dto.from = entity.from;
    dto.to = entity.to;
    dto.bonus = entity.bonus;
    return dto;
  }

  static toEntity(dto: ItemWeaponRangeDto): ItemWeaponRange {
    return new ItemWeaponRange(dto.from, dto.to, dto.bonus);
  }
}
