import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsNotEmpty, IsNumber, IsOptional, IsString, Matches, ValidateNested } from 'class-validator';
import { ItemWeapon } from '../../../domain/value-objects/item-weapon.vo.js';
import { ItemWeaponModeDto } from './item-weapon-mode.dto.js';

@ApiSchema({ description: 'The data of a weapon: the skill that uses it and the ways to attack with it.' })
export class ItemWeaponDto {
  @ApiProperty({ description: 'Identifier of the skill that uses the weapon', example: 'dagger' })
  @IsString()
  @IsNotEmpty()
  skillId: string;

  @ApiProperty({ description: 'Fumble range of the weapon', example: 3 })
  @IsNumber()
  @IsNotEmpty()
  fumble: number;

  @ApiProperty({ description: 'Ways to attack with the weapon, at least one', type: [ItemWeaponModeDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ItemWeaponModeDto)
  modes: ItemWeaponModeDto[];

  @ApiProperty({
    description: 'Tags of the type of weapon that its skill does not tell, such as fencing, which the fighting styles read',
    example: ['fencing'],
    required: false,
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @Matches(/^[a-z0-9-]{1,50}$/, { each: true })
  tags?: string[];

  static fromEntity(entity: ItemWeapon): ItemWeaponDto {
    const dto = new ItemWeaponDto();
    dto.skillId = entity.skillId;
    dto.fumble = entity.fumble;
    dto.modes = entity.modes.map(e => ItemWeaponModeDto.fromEntity(e));
    dto.tags = [...(entity.tags ?? [])];
    return dto;
  }

  static toEntity(dto: ItemWeaponDto): ItemWeapon {
    return new ItemWeapon(
      dto.skillId,
      dto.fumble,
      dto.modes.map(e => ItemWeaponModeDto.toEntity(e)),
      [...new Set(dto.tags ?? [])],
    );
  }
}
