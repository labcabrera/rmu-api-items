import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsIn, IsNotEmpty, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { ItemWeaponMode } from '../../../domain/value-objects/item-weapon-mode.vo.js';
import { WEAPON_MODES, type WeaponMode } from '../../../domain/value-objects/weapon-mode.vo.js';
import { ItemWeaponRangeDto } from './item-weapon-range.dto.js';
import { ATTACK_TYPES, type AttackType } from '../../../domain/value-objects/attack-type.vo.js';
import type { AttackTable } from '../../../domain/value-objects/attack-table.vo.js';
import type { FumbleTable } from '../../../domain/value-objects/fumble-table.vo.js';

@ApiSchema({ description: 'A way to attack with a weapon: with one or two hands, with its attack table and ranges.' })
export class ItemWeaponModeDto {
  @ApiProperty({ type: String, enum: WEAPON_MODES, description: 'Hands the mode uses', example: 'one-hand' })
  @IsIn(WEAPON_MODES)
  type: WeaponMode;

  @ApiProperty({
    description: 'Kinds of attack the mode makes',
    required: true,
    type: String,
    enum: ATTACK_TYPES,
    isArray: true,
    example: ['melee'],
  })
  @IsArray()
  @IsIn(ATTACK_TYPES, { each: true })
  attackTypes: AttackType[];

  @ApiProperty({ type: String, description: 'Identifier of the attack table of the mode', example: 'dagger' })
  @IsString()
  @IsNotEmpty()
  attackTable: AttackTable;

  @ApiProperty({ type: String, description: 'Identifier of the fumble table of the mode', example: 'dagger' })
  @IsString()
  @IsNotEmpty()
  fumbleTable: FumbleTable;

  @ApiProperty({ description: 'Adjustment to the size of the attack', example: 0 })
  @IsNumber()
  @IsNotEmpty()
  sizeAdjustment: number;

  @ApiProperty({
    description: 'Range bands of a ranged or thrown attack, each with its modifier',
    required: false,
    type: [ItemWeaponRangeDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ItemWeaponRangeDto)
  ranges: ItemWeaponRangeDto[] | undefined;

  @ApiProperty({
    type: String,
    description: 'Identifier of a second attack table the mode may use instead',
    example: 'dagger',
    required: false,
  })
  @IsOptional()
  @IsString()
  alternativeTable: AttackTable | undefined;

  @ApiProperty({
    type: Number,
    description: 'Modifier to the offensive bonus of the mode, such as the penalty of an improvised weapon',
    required: false,
    example: -30,
  })
  @IsOptional()
  @IsNumber()
  obModifier?: number;

  static fromEntity(entity: ItemWeaponMode): ItemWeaponModeDto {
    const dto = new ItemWeaponModeDto();
    dto.type = entity.type;
    dto.attackTable = entity.attackTable;
    dto.fumbleTable = entity.fumbleTable;
    dto.sizeAdjustment = entity.sizeAdjustment;
    dto.attackTypes = entity.attackTypes;
    dto.ranges = entity.ranges?.map(range => ItemWeaponRangeDto.fromEntity(range));
    dto.alternativeTable = entity.alternativeTable;
    if (entity.obModifier) dto.obModifier = entity.obModifier;
    return dto;
  }

  static toEntity(dto: ItemWeaponModeDto): ItemWeaponMode {
    return new ItemWeaponMode(
      dto.type,
      dto.attackTypes,
      dto.attackTable,
      dto.fumbleTable,
      dto.sizeAdjustment,
      dto.ranges?.map(range => ItemWeaponRangeDto.toEntity(range)),
      dto.alternativeTable,
      dto.obModifier || undefined,
    );
  }
}
