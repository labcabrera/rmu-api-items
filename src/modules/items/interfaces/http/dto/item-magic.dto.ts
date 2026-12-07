import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  MAGIC_BONUS_KINDS,
  MAGIC_ITEM_KINDS,
  MAGIC_REALMS,
  MAGIC_SPELL_USES,
  type MagicBonusKind,
  type MagicItemBonus,
  type MagicItemFeature,
  type MagicItemKind,
  type MagicItemSpell,
  type MagicSpellUse,
} from '../../../domain/value-objects/item-magic.vo.js';

/** A structured bonus of a magic item (spec 067). */
@ApiSchema({ description: 'A bonus a magic item gives.' })
export class MagicItemBonusDto {
  @ApiProperty({
    description:
      'What the bonus applies to: the offensive or defensive bonus, a skill, a stat, a resistance roll, the power points and others',
    type: String,
    enum: MAGIC_BONUS_KINDS,
    example: 'ob',
  })
  @IsIn(MAGIC_BONUS_KINDS)
  kind: MagicBonusKind;

  @ApiProperty({ description: 'Amount of the bonus', example: 10 })
  @IsNumber()
  value: number;

  @ApiProperty({
    type: String,
    required: false,
    description: 'Skill, stat or resistance the bonus applies to, when its kind needs one',
    example: 'perception',
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  target?: string | null;

  @ApiProperty({
    type: String,
    required: false,
    description: 'Type of creature the bonus works against, when it is limited to one',
    example: 'undead',
  })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  against?: string | null;

  static toEntity(dto: MagicItemBonusDto): MagicItemBonus {
    return { kind: dto.kind, value: dto.value, target: dto.target ?? null, against: dto.against ?? null };
  }
}

/** A spell of the recipe or one the item casts (spec 067). */
@ApiSchema({ description: 'A spell of a magic item: one needed to make it, or one the item casts.' })
export class MagicItemSpellDto {
  @ApiProperty({ description: 'Name of the spell', example: 'Light' })
  @IsString()
  @MaxLength(200)
  name: string;

  @ApiProperty({ description: 'Level of the spell', example: 3 })
  @IsInt()
  @Min(0)
  level: number;

  @ApiProperty({ type: String, required: false, description: 'Spell list the spell belongs to', example: 'light-law' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  list?: string | null;

  @ApiProperty({
    description: 'How the spell is used: recipe when it only makes the item, otherwise how the item casts it',
    type: String,
    enum: MAGIC_SPELL_USES,
    example: 'daily',
  })
  @IsIn(MAGIC_SPELL_USES)
  use: MagicSpellUse;

  @ApiProperty({ type: Number, required: false, description: 'Uses per day, only for the daily use', example: 2 })
  @IsOptional()
  @IsInt()
  @Min(1)
  perDay?: number | null;

  static toEntity(dto: MagicItemSpellDto): MagicItemSpell {
    return { name: dto.name, level: dto.level, list: dto.list ?? null, use: dto.use, perDay: dto.perDay ?? null };
  }
}

/** The magic block of an item type (spec 067, decision 4): any category may have it. */
@ApiSchema({ description: 'The magic of an item: its level and kind, what it costs to make and buy, and the bonuses and spells it gives.' })
export class ItemMagicDto {
  @ApiProperty({ description: 'Level of the magic item, 0 or more', example: 5 })
  @IsInt()
  @Min(0)
  itemLevel: number;

  @ApiProperty({ description: 'Kind of magic item, by how its magic works', type: String, enum: MAGIC_ITEM_KINDS, example: 'weapon' })
  @IsIn(MAGIC_ITEM_KINDS)
  kind: MagicItemKind;

  @ApiProperty({ type: Number, required: false, description: 'Days of work to make it', example: 12 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  days: number | null;

  @ApiProperty({ type: Number, required: false, description: 'Standard price in gold, with the base item included', example: 250 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  standardPrice: number | null;

  @ApiProperty({ type: Number, required: false, description: 'Part of the standard price that is the base item, in gold', example: 5 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  basePrice: number | null;

  @ApiProperty({ required: false, description: 'Whether it needs attunement; false when missing', example: false })
  @IsOptional()
  @IsBoolean()
  attunement: boolean;

  @ApiProperty({ type: Number, required: false, description: 'Most charges it holds', example: 20 })
  @IsOptional()
  @IsInt()
  @Min(1)
  charges: number | null;

  @ApiProperty({ description: 'Realm of magic of the item', type: String, enum: MAGIC_REALMS, required: false, example: 'essence' })
  @IsOptional()
  @IsIn(MAGIC_REALMS)
  realm: string | null;

  @ApiProperty({ type: [MagicItemBonusDto], required: false, description: 'Bonuses it gives; none when missing' })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @ValidateNested({ each: true })
  @Type(() => MagicItemBonusDto)
  bonuses: MagicItemBonusDto[];

  @ApiProperty({ type: [MagicItemSpellDto], required: false, description: 'Spells that make it and spells it casts; none when missing' })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(100)
  @ValidateNested({ each: true })
  @Type(() => MagicItemSpellDto)
  spells: MagicItemSpellDto[];

  @ApiProperty({ type: String, required: false, description: 'Section of the rulebook it comes from', example: '6.5' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  section: string | null;

  static toEntity(dto: ItemMagicDto): MagicItemFeature {
    return {
      itemLevel: dto.itemLevel,
      kind: dto.kind,
      days: dto.days ?? null,
      standardPrice: dto.standardPrice ?? null,
      basePrice: dto.basePrice ?? null,
      attunement: dto.attunement ?? false,
      charges: dto.charges ?? null,
      realm: dto.realm ?? null,
      bonuses: (dto.bonuses ?? []).map(bonus => MagicItemBonusDto.toEntity(bonus)),
      spells: (dto.spells ?? []).map(spell => MagicItemSpellDto.toEntity(spell)),
      section: dto.section ?? null,
    };
  }
}
