import { ApiProperty, ApiSchema } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { DIFFICULTY_CODES, type DifficultyCode } from '../../../domain/value-objects/difficulty-code.vo.js';
import {
  ACID_STRENGTHS,
  ACID_TARGETS,
  ANIMAL_STAGES,
  type AcidStrength,
  type AcidTarget,
  type AnimalStage,
  BIOMES,
  type Biome,
  CRITICAL_SEVERITIES,
  type CriticalSeverity,
  GEM_GRADES,
  type GemGrade,
  HERB_EFFECT_DELAYS,
  HERB_GROUPS,
  HERB_INJURY_KINDS,
  HERB_PREPS,
  type HerbEffectDelay,
  type HerbEffects,
  type HerbGroup,
  type HerbInjuryKind,
  type HerbPrep,
  type ItemAcid,
  type ItemAnimal,
  type ItemDecimalRange,
  type ItemGem,
  type ItemHerb,
  type ItemIntoxicant,
  type ItemJewelry,
  type ItemProperty,
  type ItemAmmunition,
  type ItemAntidote,
  type ItemContainer,
  type ItemFeatures,
  type ItemLight,
  type ItemPoison,
  type ItemRange,
  type ItemTransport,
  POISON_CATEGORIES,
  POISON_FORMS,
  POISON_SEVERITIES,
  type PoisonCategory,
  type PoisonForm,
  type PoisonSeverity,
} from '../../../domain/value-objects/item-features.vo.js';
import { ItemMagicDto } from './item-magic.dto.js';

@ApiSchema({ description: 'What a container holds. Each measure is optional.' })
export class ItemContainerDto {
  @ApiProperty({ type: Number, description: 'Pounds it holds', required: false, example: 20 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  weight: number | null;

  @ApiProperty({ type: Number, description: 'Cubic feet it holds', required: false, example: 1 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  volume: number | null;

  @ApiProperty({ type: Number, description: 'Gallons it holds', required: false, example: 3 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  liquid: number | null;

  @ApiProperty({ type: Number, description: 'Units it holds (arrows, weapons)', required: false, example: 20 })
  @IsOptional()
  @IsInt()
  @Min(0)
  units: number | null;

  static toEntity(dto: ItemContainerDto): ItemContainer {
    return { weight: dto.weight ?? null, volume: dto.volume ?? null, liquid: dto.liquid ?? null, units: dto.units ?? null };
  }
}

@ApiSchema({ description: 'A light source.' })
export class ItemLightDto {
  @ApiProperty({ type: Number, description: 'Radius lit, in feet', required: false, example: 10 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  radius: number | null;

  @ApiProperty({ type: Number, description: 'Hours of light of each load', required: false, example: 2 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  durationHours: number | null;

  static toEntity(dto: ItemLightDto): ItemLight {
    return { radius: dto.radius ?? null, durationHours: dto.durationHours ?? null };
  }
}

@ApiSchema({ description: 'What a mount or a vehicle carries and how fast it moves.' })
export class ItemTransportDto {
  @ApiProperty({ type: Number, description: 'Pounds it carries', required: false, example: 300 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  capacity: number | null;

  @ApiProperty({ type: Number, description: 'Feet per round', required: false, example: 20 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  speed: number | null;

  static toEntity(dto: ItemTransportDto): ItemTransport {
    return { capacity: dto.capacity ?? null, speed: dto.speed ?? null };
  }
}

@ApiSchema({ description: 'Ammunition: what shoots it and how it changes the attack.' })
export class ItemAmmunitionDto {
  @ApiProperty({ type: [String], description: 'Identifiers of the items that shoot it', example: ['short-bow'] })
  @IsArray()
  @ArrayMaxSize(50)
  @IsString({ each: true })
  launchers: string[];

  @ApiProperty({ type: Number, description: 'Adjustment to the size of the attack', example: 0 })
  @IsInt()
  sizeAdjustment: number;

  static toEntity(dto: ItemAmmunitionDto): ItemAmmunition {
    return { launchers: [...new Set(dto.launchers)], sizeAdjustment: dto.sizeAdjustment };
  }
}

@ApiSchema({ description: 'A range of whole numbers, both ends included, rolled when the item is used.' })
export class ItemRangeDto {
  @ApiProperty({ description: 'Lowest value', example: 1 })
  @IsInt()
  @Min(0)
  min: number;

  @ApiProperty({ description: 'Highest value', example: 10 })
  @IsInt()
  @Min(0)
  max: number;

  static toEntity(dto: ItemRangeDto | null | undefined): ItemRange | null {
    return dto ? { min: dto.min, max: dto.max } : null;
  }
}

/** Spec 042, decision 2. */
@ApiSchema({ description: 'A poison. Its own effects beyond these fields are in the description of the item.' })
export class ItemPoisonDto {
  @ApiProperty({
    description: 'Category of the poison, which gives its general effects',
    type: String,
    enum: POISON_CATEGORIES,
    example: 'circulatory',
  })
  @IsIn(POISON_CATEGORIES)
  category: PoisonCategory;

  @ApiProperty({ description: 'Attack level of the resistance roll', example: 5 })
  @IsInt()
  @Min(0)
  level: number;

  @ApiProperty({ description: 'How the poison is delivered', type: String, enum: POISON_FORMS, example: 'paste' })
  @IsIn(POISON_FORMS)
  form: PoisonForm;

  @ApiProperty({ type: String, enum: POISON_SEVERITIES, required: false, description: 'Worst severity it can reach; extreme when null' })
  @IsOptional()
  @IsIn(POISON_SEVERITIES)
  maxSeverity: PoisonSeverity | null;

  @ApiProperty({ type: ItemRangeDto, required: false, description: 'Hits dealt at once when the resistance roll fails' })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemRangeDto)
  immediateHits: ItemRangeDto | null;

  @ApiProperty({ type: ItemRangeDto, required: false, description: 'Rounds until its first effects' })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemRangeDto)
  onsetRounds: ItemRangeDto | null;

  static toEntity(dto: ItemPoisonDto): ItemPoison {
    return {
      category: dto.category,
      level: dto.level,
      form: dto.form,
      maxSeverity: dto.maxSeverity ?? null,
      immediateHits: ItemRangeDto.toEntity(dto.immediateHits),
      onsetRounds: ItemRangeDto.toEntity(dto.onsetRounds),
    };
  }
}

@ApiSchema({ description: 'An antidote: it stops the poisons of its categories up to its level.' })
export class ItemAntidoteDto {
  @ApiProperty({
    description: 'Categories of poison it stops; any for all of them',
    type: [String],
    enum: [...POISON_CATEGORIES, 'any'],
    example: ['nerve'],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(10)
  @IsIn([...POISON_CATEGORIES, 'any'], { each: true })
  categories: (PoisonCategory | 'any')[];

  @ApiProperty({ description: 'Highest poison level it stops', example: 4 })
  @IsInt()
  @Min(0)
  level: number;

  @ApiProperty({ type: Number, required: false, description: 'Hours after the exposure it still works; any time when null' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  withinHours: number | null;

  static toEntity(dto: ItemAntidoteDto): ItemAntidote {
    return { categories: [...new Set(dto.categories)], level: dto.level, withinHours: dto.withinHours ?? null };
  }
}

const KEBAB_KEY = /^[a-z0-9]+(-[a-z0-9]+)*$/;

@ApiSchema({ description: 'A range of decimal numbers, both ends included.' })
export class ItemDecimalRangeDto {
  @ApiProperty({ description: 'Lowest value', example: 7 })
  @IsNumber()
  @Min(0)
  min: number;

  @ApiProperty({ description: 'Highest value', example: 7.5 })
  @IsNumber()
  @Min(0)
  max: number;

  static toEntity(dto: ItemDecimalRangeDto | null | undefined): ItemDecimalRange | null {
    return dto ? { min: dto.min, max: dto.max } : null;
  }
}

/** Only what a rule reads; the rest of the effect is in the description (spec 062). */
@ApiSchema({ description: 'The effects of a herb the game applies by itself. The rest of the effect is in the description of the item.' })
export class HerbEffectsDto {
  @ApiProperty({ type: ItemRangeDto, required: false, description: 'Hits it restores, as a range to roll' })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemRangeDto)
  heal: ItemRangeDto | null;

  @ApiProperty({ type: Number, required: false, description: 'Rounds of stun it removes; 999 removes all of them', example: 3 })
  @IsOptional()
  @IsInt()
  @Min(0)
  stunRelief: number | null;

  @ApiProperty({ type: [String], enum: HERB_INJURY_KINDS, required: false, description: 'Types of injury it treats', example: ['bone'] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsIn(HERB_INJURY_KINDS, { each: true })
  treats: HerbInjuryKind[] | null;

  @ApiProperty({ type: Number, required: false, description: 'Bonus to the roll of the recovery time', example: 10 })
  @IsOptional()
  @IsInt()
  recoveryBonus: number | null;

  static toEntity(dto: HerbEffectsDto | null | undefined): HerbEffects | null {
    if (!dto) return null;
    return {
      heal: ItemRangeDto.toEntity(dto.heal),
      stunRelief: dto.stunRelief ?? null,
      treats: dto.treats ? [...new Set(dto.treats)] : null,
      recoveryBonus: dto.recoveryBonus ?? null,
    };
  }
}

/** A herb (spec 062). An antidote herb also has the antidote block. */
@ApiSchema({ description: 'A herb: where it grows, how it is found and taken, and what it does.' })
export class ItemHerbDto {
  @ApiProperty({ description: 'Group of the herb, by what it is used for', type: String, enum: HERB_GROUPS, example: 'general' })
  @IsIn(HERB_GROUPS)
  group: HerbGroup;

  @ApiProperty({ type: [String], enum: BIOMES, description: 'Codes of the biomes it grows in', example: ['F', 'D'] })
  @IsArray()
  @ArrayMaxSize(BIOMES.length)
  @IsIn(BIOMES, { each: true })
  biomes: Biome[];

  @ApiProperty({ description: 'Whether it also grows at high altitude', example: false })
  @IsBoolean()
  highAltitude: boolean;

  @ApiProperty({
    type: String,
    enum: DIFFICULTY_CODES,
    description: 'Difficulty to find it, as a difficulty code from c (casual) to ni (nigh impossible)',
    example: 'h',
  })
  @IsIn(DIFFICULTY_CODES)
  find: DifficultyCode;

  @ApiProperty({ description: 'Part of the plant, as a kebab-case key', example: 'leaf' })
  @IsString()
  @MaxLength(50)
  @Matches(KEBAB_KEY)
  form: string;

  @ApiProperty({ description: 'How it is prepared or taken', type: String, enum: HERB_PREPS, example: 'brew' })
  @IsIn(HERB_PREPS)
  prep: HerbPrep;

  @ApiProperty({ type: String, required: false, description: 'Season it is found in, as a short text', example: 'Spring' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  season: string | null;

  @ApiProperty({ description: 'How long it takes to work', type: String, enum: HERB_EFFECT_DELAYS, example: 'immediate' })
  @IsIn(HERB_EFFECT_DELAYS)
  effectDelay: HerbEffectDelay;

  @ApiProperty({ description: 'Whether it is magical; false for the mundane herbs', example: true })
  @IsBoolean()
  magical: boolean;

  @ApiProperty({ description: 'Addiction factor of the herb; null when it is not addictive', type: Number, required: false, example: 5 })
  @IsOptional()
  @IsInt()
  @Min(0)
  addictionFactor: number | null;

  @ApiProperty({ description: 'Effects the game applies by itself', type: HerbEffectsDto, required: false })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => HerbEffectsDto)
  effects: HerbEffectsDto | null;

  static toEntity(dto: ItemHerbDto): ItemHerb {
    return {
      group: dto.group,
      biomes: [...new Set(dto.biomes)],
      highAltitude: dto.highAltitude,
      find: dto.find,
      form: dto.form,
      prep: dto.prep,
      season: dto.season ?? null,
      effectDelay: dto.effectDelay,
      magical: dto.magical,
      addictionFactor: dto.addictionFactor ?? null,
      effects: HerbEffectsDto.toEntity(dto.effects),
    };
  }
}

@ApiSchema({ description: 'What an acid does when it splashes.' })
export class AcidSplashDto {
  @ApiProperty({ type: String, enum: CRITICAL_SEVERITIES, description: 'Severity of the acid critical', example: 'A' })
  @IsIn(CRITICAL_SEVERITIES)
  severity: CriticalSeverity;

  @ApiProperty({ description: 'Modifier of the critical roll', example: -50 })
  @IsInt()
  modifier: number;
}

@ApiSchema({ description: 'What an acid does to what is immersed in it.' })
export class AcidImmersionDto {
  @ApiProperty({ description: 'Severity of the acid critical', example: 'B' })
  @IsString()
  @MaxLength(5)
  severity: string;

  @ApiProperty({ description: 'Criticals it deals each time', example: 2 })
  @IsInt()
  @Min(1)
  count: number;

  @ApiProperty({ description: 'Rounds between one time and the next', example: 1 })
  @IsInt()
  @Min(1)
  everyRounds: number;
}

@ApiSchema({ description: 'What an acid does when it is swallowed.' })
export class AcidIngestionDto {
  @ApiProperty({ description: 'Attack level of the resistance roll', example: 5 })
  @IsInt()
  @Min(0)
  level: number;

  @ApiProperty({ description: 'Penalty for each step of failure of the resistance roll', example: -1 })
  @IsInt()
  penalty: number;

  @ApiProperty({ description: 'Points of failure that make one step', example: 3 })
  @IsInt()
  @Min(1)
  perFailure: number;
}

/** An acid (spec 062); holy water only harms undead and demons. */
@ApiSchema({ description: 'An acid: its strength and what it does by splash, immersion and ingestion.' })
export class ItemAcidDto {
  @ApiProperty({ description: 'Strength of the acid', type: String, enum: ACID_STRENGTHS, example: 'mild' })
  @IsIn(ACID_STRENGTHS)
  strength: AcidStrength;

  @ApiProperty({ description: 'Effect of a splash; null when it has none', type: AcidSplashDto, required: false })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => AcidSplashDto)
  splash: AcidSplashDto | null;

  @ApiProperty({ description: 'Effect of an immersion; null when it has none', type: AcidImmersionDto, required: false })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => AcidImmersionDto)
  immersion: AcidImmersionDto | null;

  @ApiProperty({ description: 'Effect of swallowing it; null when it has none', type: AcidIngestionDto, required: false })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => AcidIngestionDto)
  ingestion: AcidIngestionDto | null;

  @ApiProperty({ description: 'Modifier to the breakage checks of what it touches', example: 10 })
  @IsInt()
  breakageMod: number;

  @ApiProperty({
    description: 'Difficulty to make it, as a difficulty code from c (casual) to ni (nigh impossible)',
    type: String,
    enum: DIFFICULTY_CODES,
    example: 'm',
  })
  @IsIn(DIFFICULTY_CODES)
  craftDifficulty: DifficultyCode;

  @ApiProperty({
    description: 'What it harms: any target, or only undead, demons or both',
    type: String,
    enum: ACID_TARGETS,
    example: 'any',
  })
  @IsIn(ACID_TARGETS)
  targets: AcidTarget;

  static toEntity(dto: ItemAcidDto): ItemAcid {
    return {
      strength: dto.strength,
      splash: dto.splash ? { severity: dto.splash.severity, modifier: dto.splash.modifier } : null,
      immersion: dto.immersion
        ? { severity: dto.immersion.severity, count: dto.immersion.count, everyRounds: dto.immersion.everyRounds }
        : null,
      ingestion: dto.ingestion
        ? { level: dto.ingestion.level, penalty: dto.ingestion.penalty, perFailure: dto.ingestion.perFailure }
        : null,
      breakageMod: dto.breakageMod,
      craftDifficulty: dto.craftDifficulty,
      targets: dto.targets,
    };
  }
}

@ApiSchema({ description: 'An intoxicant.' })
export class ItemIntoxicantDto {
  @ApiProperty({
    description: 'Addiction factor of the intoxicant; null when it is not addictive',
    type: Number,
    required: false,
    example: 10,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  addictionFactor: number | null;

  @ApiProperty({ type: String, required: false, description: 'Its form, as a kebab-case key', example: 'leaf' })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  @Matches(KEBAB_KEY)
  form: string | null;

  @ApiProperty({ description: 'How it is prepared or taken', type: String, enum: HERB_PREPS, required: false, example: 'ingest' })
  @IsOptional()
  @IsIn(HERB_PREPS)
  prep: HerbPrep | null;

  static toEntity(dto: ItemIntoxicantDto): ItemIntoxicant {
    return { addictionFactor: dto.addictionFactor ?? null, form: dto.form ?? null, prep: dto.prep ?? null };
  }
}

/** Magic affinity of a gem (Table 2-4f). */
@ApiSchema({ description: 'The magic affinity of a gem.' })
export class GemMagicDto {
  @ApiProperty({ description: 'Spells the gem has an affinity with, as a text', type: String, required: false })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  spells: string | null;

  @ApiProperty({ type: [String], description: 'Keys of the stats the gem has an affinity with', example: ['in'] })
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  @MaxLength(20, { each: true })
  stats: string[];

  @ApiProperty({ description: 'Skills the gem has an affinity with, as a text', type: String, required: false })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  skills: string | null;

  @ApiProperty({ description: 'Any other affinity, as a text', type: String, required: false })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  other: string | null;
}

/** A gem (spec 062): its value is per carat, so info.cost is null. */
@ApiSchema({ description: 'A gem. Its value is per carat, so the item has no cost of its own.' })
export class ItemGemDto {
  @ApiProperty({ description: 'Whether the gem is precious or semi-precious', type: String, enum: GEM_GRADES, example: 'precious' })
  @IsIn(GEM_GRADES)
  grade: GemGrade;

  @ApiProperty({ description: 'Mineral of the gem, as a kebab-case key shared by its varieties', example: 'beryl' })
  @IsString()
  @MaxLength(50)
  @Matches(KEBAB_KEY)
  mineral: string;

  @ApiProperty({ description: 'Value of one carat, in gold', example: 12.5 })
  @IsNumber()
  @Min(0)
  valuePerCarat: number;

  @ApiProperty({ description: 'Range of its hardness', type: ItemDecimalRangeDto, required: false })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemDecimalRangeDto)
  hardness: ItemDecimalRangeDto | null;

  @ApiProperty({ description: 'Range of its specific gravity', type: ItemDecimalRangeDto, required: false })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemDecimalRangeDto)
  specificGravity: ItemDecimalRangeDto | null;

  @ApiProperty({ type: String, required: false, description: 'Code of its luster', example: 'V' })
  @IsOptional()
  @IsString()
  @MaxLength(10)
  luster: string | null;

  @ApiProperty({ type: Number, required: false, description: 'Carats of a sphere of one centimetre', example: 2.5 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  caratsPerCm: number | null;

  @ApiProperty({ description: 'Magic affinity of the gem', type: GemMagicDto, required: false })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => GemMagicDto)
  magic: GemMagicDto | null;

  static toEntity(dto: ItemGemDto): ItemGem {
    return {
      grade: dto.grade,
      mineral: dto.mineral,
      valuePerCarat: dto.valuePerCarat,
      hardness: ItemDecimalRangeDto.toEntity(dto.hardness),
      specificGravity: ItemDecimalRangeDto.toEntity(dto.specificGravity),
      luster: dto.luster ?? null,
      caratsPerCm: dto.caratsPerCm ?? null,
      magic: dto.magic
        ? {
            spells: dto.magic.spells ?? null,
            stats: [...dto.magic.stats],
            skills: dto.magic.skills ?? null,
            other: dto.magic.other ?? null,
          }
        : null,
    };
  }
}

@ApiSchema({ description: 'The range of the base value of a type of jewelry.' })
export class JewelryValueDto {
  @ApiProperty({ description: 'Lowest base value', example: 1 })
  @IsNumber()
  @Min(0)
  min: number;

  @ApiProperty({ description: 'Highest base value', example: 100 })
  @IsNumber()
  @Min(0)
  max: number;

  @ApiProperty({ description: 'Dice that roll the value, such as 1d100', type: String, required: false, example: '1d100' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  dice: string | null;

  @ApiProperty({ description: 'Whether the roll is open-ended upwards', example: true })
  @IsBoolean()
  openEnded: boolean;
}

/** A jewelry type (spec 062): the base value range before the class factor. */
@ApiSchema({ description: 'A type of jewelry.' })
export class ItemJewelryDto {
  @ApiProperty({ description: 'Range of its base value', type: JewelryValueDto })
  @IsObject()
  @ValidateNested()
  @Type(() => JewelryValueDto)
  value: JewelryValueDto;

  @ApiProperty({
    type: String,
    required: false,
    description: 'Where it is worn, as a kebab-case key: finger, ear, neck and others',
    example: 'finger',
  })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  @Matches(KEBAB_KEY)
  slot: string | null;

  static toEntity(dto: ItemJewelryDto): ItemJewelry {
    return {
      value: { min: dto.value.min, max: dto.value.max, dice: dto.value.dice ?? null, openEnded: dto.value.openEnded },
      slot: dto.slot ?? null,
    };
  }
}

/** An animal for sale (spec 062). */
@ApiSchema({ description: 'An animal for sale.' })
export class ItemAnimalDto {
  @ApiProperty({ type: String, required: false, description: 'Identifier of its creature in the NPCs API, when there is one' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  npcId: string | null;

  @ApiProperty({ description: 'Whether the animal is trained', example: false })
  @IsBoolean()
  trained: boolean;

  @ApiProperty({ description: 'Stage of life of the animal', type: String, enum: ANIMAL_STAGES, example: 'adult' })
  @IsIn(ANIMAL_STAGES)
  stage: AnimalStage;

  @ApiProperty({ description: 'Whether the animal is domesticated', example: true })
  @IsBoolean()
  domesticated: boolean;

  static toEntity(dto: ItemAnimalDto): ItemAnimal {
    return { npcId: dto.npcId ?? null, trained: dto.trained, stage: dto.stage, domesticated: dto.domesticated };
  }
}

/** A property (spec 062): rent in gold per year. */
@ApiSchema({ description: 'A property, such as a house or a piece of land.' })
export class ItemPropertyDto {
  @ApiProperty({ type: Number, required: false, description: 'Rent of the property, in gold per year', example: 10 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  rent: number | null;

  @ApiProperty({ description: 'Size of the property, as a text', type: String, required: false, example: '20x30 ft' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  size: string | null;

  @ApiProperty({ description: 'Height of the property, as a text', type: String, required: false, example: '2 floors' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  height: string | null;

  static toEntity(dto: ItemPropertyDto): ItemProperty {
    return { rent: dto.rent ?? null, size: dto.size ?? null, height: dto.height ?? null };
  }
}

/** The general equipment blocks (workspace spec 041, decision 4): each one optional. */
@ApiSchema({
  description: 'What an item does or is besides being carried, as optional blocks. An item has only the blocks that apply to it.',
})
export class ItemFeaturesDto {
  @ApiProperty({ description: 'Data of a container', type: ItemContainerDto, required: false })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemContainerDto)
  container?: ItemContainerDto | null;

  @ApiProperty({ description: 'Data of a light source', type: ItemLightDto, required: false })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemLightDto)
  light?: ItemLightDto | null;

  @ApiProperty({ description: 'Data of a mount or a vehicle', type: ItemTransportDto, required: false })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemTransportDto)
  transport?: ItemTransportDto | null;

  @ApiProperty({ description: 'Data of ammunition', type: ItemAmmunitionDto, required: false })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemAmmunitionDto)
  ammunition?: ItemAmmunitionDto | null;

  @ApiProperty({ type: ItemPoisonDto, required: false, description: 'Data of a poison' })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemPoisonDto)
  poison?: ItemPoisonDto | null;

  @ApiProperty({ type: ItemAntidoteDto, required: false, description: 'Data of an antidote' })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemAntidoteDto)
  antidote?: ItemAntidoteDto | null;

  @ApiProperty({ type: ItemHerbDto, required: false, description: 'Data of a herb' })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemHerbDto)
  herb?: ItemHerbDto | null;

  @ApiProperty({ type: ItemAcidDto, required: false, description: 'Data of an acid' })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemAcidDto)
  acid?: ItemAcidDto | null;

  @ApiProperty({ type: ItemIntoxicantDto, required: false, description: 'Data of an intoxicant' })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemIntoxicantDto)
  intoxicant?: ItemIntoxicantDto | null;

  @ApiProperty({ type: ItemGemDto, required: false, description: 'Data of a gem' })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemGemDto)
  gem?: ItemGemDto | null;

  @ApiProperty({ type: ItemJewelryDto, required: false, description: 'Data of a type of jewelry' })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemJewelryDto)
  jewelry?: ItemJewelryDto | null;

  @ApiProperty({ type: ItemAnimalDto, required: false, description: 'Data of an animal for sale' })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemAnimalDto)
  animal?: ItemAnimalDto | null;

  @ApiProperty({ type: ItemPropertyDto, required: false, description: 'Data of a property' })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemPropertyDto)
  property?: ItemPropertyDto | null;

  @ApiProperty({ type: ItemMagicDto, required: false, description: 'Data of a magic item, which an item of any category may have' })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ItemMagicDto)
  magic?: ItemMagicDto | null;

  /** Only the blocks it has; null when it has none. */
  static toEntity(dto: ItemFeaturesDto): ItemFeatures | null {
    const features: ItemFeatures = {};
    if (dto.container) features.container = ItemContainerDto.toEntity(dto.container);
    if (dto.light) features.light = ItemLightDto.toEntity(dto.light);
    if (dto.transport) features.transport = ItemTransportDto.toEntity(dto.transport);
    if (dto.ammunition) features.ammunition = ItemAmmunitionDto.toEntity(dto.ammunition);
    if (dto.poison) features.poison = ItemPoisonDto.toEntity(dto.poison);
    if (dto.antidote) features.antidote = ItemAntidoteDto.toEntity(dto.antidote);
    if (dto.herb) features.herb = ItemHerbDto.toEntity(dto.herb);
    if (dto.acid) features.acid = ItemAcidDto.toEntity(dto.acid);
    if (dto.intoxicant) features.intoxicant = ItemIntoxicantDto.toEntity(dto.intoxicant);
    if (dto.gem) features.gem = ItemGemDto.toEntity(dto.gem);
    if (dto.jewelry) features.jewelry = ItemJewelryDto.toEntity(dto.jewelry);
    if (dto.animal) features.animal = ItemAnimalDto.toEntity(dto.animal);
    if (dto.property) features.property = ItemPropertyDto.toEntity(dto.property);
    if (dto.magic) features.magic = ItemMagicDto.toEntity(dto.magic);
    return Object.keys(features).length > 0 ? features : null;
  }

  static fromEntity(entity: ItemFeatures | null | undefined): ItemFeaturesDto | null {
    if (!entity) return null;
    const dto = new ItemFeaturesDto();
    if (entity.container) dto.container = { ...entity.container };
    if (entity.light) dto.light = { ...entity.light };
    if (entity.transport) dto.transport = { ...entity.transport };
    if (entity.ammunition) dto.ammunition = { ...entity.ammunition, launchers: [...entity.ammunition.launchers] };
    if (entity.poison) dto.poison = Object.assign(new ItemPoisonDto(), entity.poison);
    if (entity.antidote) dto.antidote = { ...entity.antidote, categories: [...entity.antidote.categories] };
    if (entity.herb) dto.herb = structuredClone(entity.herb);
    if (entity.acid) dto.acid = structuredClone(entity.acid);
    if (entity.intoxicant) dto.intoxicant = structuredClone(entity.intoxicant);
    if (entity.gem) dto.gem = structuredClone(entity.gem);
    if (entity.jewelry) dto.jewelry = structuredClone(entity.jewelry);
    if (entity.animal) dto.animal = structuredClone(entity.animal);
    if (entity.property) dto.property = structuredClone(entity.property);
    if (entity.magic) dto.magic = structuredClone(entity.magic);
    return Object.keys(dto).length > 0 ? dto : null;
  }
}
