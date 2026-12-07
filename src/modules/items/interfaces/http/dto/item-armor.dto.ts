import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { ArrayMaxSize, IsArray, IsIn, IsNumber, IsOptional } from 'class-validator';
import { ARMOR_SLOTS, type ArmorSlot } from '../../../domain/value-objects/armor-slot.vo.js';
import { DIFFICULTY_CODES, type DifficultyCode } from '../../../domain/value-objects/difficulty-code.vo.js';
import type { ItemArmor } from '../../../domain/value-objects/item-armor.vo.js';
import { ARMOR_CLASSES, type ArmorClass } from '../../../domain/value-objects/item-features.vo.js';

@ApiSchema({ description: 'The data of an armor: where it is worn, how it protects and what it costs to wear.' })
export class ItemArmorDto {
  @ApiProperty({ description: 'Part of the body the armor is worn on', type: String, enum: ARMOR_SLOTS, example: 'body' })
  @IsIn(ARMOR_SLOTS)
  slot: ArmorSlot;

  @ApiProperty({ description: 'Armor type, the number the attack tables are read with', type: Number, example: 5 })
  @IsNumber()
  at: number;

  @ApiProperty({ description: 'Weight of the armor as a percent of the weight of who wears it', type: Number, example: 10 })
  @IsNumber()
  enc: number;

  @ApiProperty({ description: 'Penalty to the maneuvers while wearing the armor', type: Number, example: -10 })
  @IsNumber()
  maneuverPenalty: number;

  @ApiProperty({ description: 'Penalty to the ranged attacks while wearing the armor', type: Number, example: 0 })
  @IsNumber()
  rangedPenalty: number;

  @ApiProperty({ description: 'Penalty to perception while wearing the armor', type: Number, example: 0 })
  @IsNumber()
  perceptionPenalty: number;

  @ApiProperty({
    description: 'Base difficulty of the maneuvers in the armor, as a difficulty code from c (casual) to ni (nigh impossible)',
    type: String,
    enum: DIFFICULTY_CODES,
    example: 'm',
  })
  @IsIn(DIFFICULTY_CODES)
  baseDifficulty: DifficultyCode;

  @ApiProperty({
    description: 'Parts of the body it covers, its slot among them; only its slot when missing',
    type: String,
    enum: ARMOR_SLOTS,
    isArray: true,
    required: false,
    example: ['body', 'head', 'arms', 'legs'],
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(ARMOR_SLOTS.length)
  @IsIn(ARMOR_SLOTS, { each: true })
  coverage?: ArmorSlot[] | null;

  @ApiProperty({
    description: 'Weight class of a helmet, vambraces or greaves',
    type: String,
    enum: ARMOR_CLASSES,
    required: false,
    example: 'heavy',
  })
  @IsOptional()
  @IsIn(ARMOR_CLASSES)
  class?: ArmorClass | null;

  static toEntity(dto: ItemArmorDto): ItemArmor {
    return {
      slot: dto.slot,
      at: dto.at,
      enc: dto.enc,
      maneuverPenalty: dto.maneuverPenalty,
      rangedPenalty: dto.rangedPenalty,
      perceptionPenalty: dto.perceptionPenalty,
      baseDifficulty: dto.baseDifficulty,
      ...(dto.coverage?.length ? { coverage: [...new Set(dto.coverage)] } : {}),
      ...(dto.class ? { class: dto.class } : {}),
    };
  }

  static fromEntity(entity: ItemArmor): ItemArmorDto {
    const dto = new ItemArmorDto();
    dto.slot = entity.slot;
    dto.at = entity.at;
    dto.enc = entity.enc;
    dto.maneuverPenalty = entity.maneuverPenalty;
    dto.rangedPenalty = entity.rangedPenalty;
    dto.perceptionPenalty = entity.perceptionPenalty;
    dto.baseDifficulty = entity.baseDifficulty;
    if (entity.coverage?.length) dto.coverage = [...entity.coverage];
    if (entity.class) dto.class = entity.class;
    return dto;
  }
}
