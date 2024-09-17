import type * as edgedb from "edgedb";
export declare namespace std {
    interface BaseObject {
        "id": string;
    }
    interface $Object extends BaseObject {
    }
    type Endian = "Little" | "Big";
    interface FreeObject extends BaseObject {
    }
    type JsonEmpty = "ReturnEmpty" | "ReturnTarget" | "Error" | "UseNull" | "DeleteKey";
    namespace enc {
        type Base64Alphabet = "standard" | "urlsafe";
    }
}
export declare namespace base {
    interface Amount extends std.$Object {
        "value": number;
    }
    interface Timestamp extends std.$Object {
        "createdAt": Date;
        "updatedAt": Date;
    }
    interface Creator extends Timestamp {
        "creator": string;
    }
    interface Currency extends std.$Object {
        "name": string;
        "symbol": string;
    }
    interface Enabled extends std.$Object {
        "enabled": boolean;
    }
    interface Event extends std.$Object {
        "endAt": Date;
        "startAt": Date;
    }
    interface Owner extends Creator {
        "owner": string;
    }
    type Platform = "Telegram";
    interface SoftDeleteble extends std.$Object {
        "isDeleted": boolean;
        "deletedAt"?: Date | null;
    }
    interface TimestampEvent extends Timestamp, Event {
    }
    interface Verified extends std.$Object {
        "verified": boolean;
    }
}
export declare namespace cfg {
    interface ConfigObject extends std.BaseObject {
    }
    interface AbstractConfig extends ConfigObject {
        "extensions": ExtensionConfig[];
        "session_idle_timeout": edgedb.Duration;
        "session_idle_transaction_timeout": edgedb.Duration;
        "query_execution_timeout": edgedb.Duration;
        "listen_port": number;
        "listen_addresses": string[];
        "auth": Auth[];
        "allow_dml_in_functions"?: boolean | null;
        "allow_bare_ddl"?: AllowBareDDL | null;
        "apply_access_policies"?: boolean | null;
        "allow_user_specified_id"?: boolean | null;
        "cors_allow_origins": string[];
        "auto_rebuild_query_cache"?: boolean | null;
        "auto_rebuild_query_cache_timeout"?: edgedb.Duration | null;
        "query_cache_mode"?: QueryCacheMode | null;
        "shared_buffers"?: edgedb.ConfigMemory | null;
        "query_work_mem"?: edgedb.ConfigMemory | null;
        "maintenance_work_mem"?: edgedb.ConfigMemory | null;
        "effective_cache_size"?: edgedb.ConfigMemory | null;
        "effective_io_concurrency"?: number | null;
        "default_statistics_target"?: number | null;
        "force_database_error"?: string | null;
        "_pg_prepared_statement_cache_size": number;
    }
    type AllowBareDDL = "AlwaysAllow" | "NeverAllow";
    interface Auth extends ConfigObject {
        "priority": number;
        "user": string[];
        "method"?: AuthMethod | null;
        "comment"?: string | null;
    }
    interface AuthMethod extends ConfigObject {
        "transports": ConnectionTransport[];
    }
    interface DatabaseConfig extends AbstractConfig {
    }
    interface BranchConfig extends DatabaseConfig {
    }
    interface Config extends AbstractConfig {
    }
    type ConnectionTransport = "TCP" | "TCP_PG" | "HTTP" | "SIMPLE_HTTP" | "HTTP_METRICS" | "HTTP_HEALTH";
    interface ExtensionConfig extends ConfigObject {
        "cfg": AbstractConfig;
    }
    interface InstanceConfig extends AbstractConfig {
    }
    interface JWT extends AuthMethod {
        "transports": ConnectionTransport[];
    }
    interface Password extends AuthMethod {
        "transports": ConnectionTransport[];
    }
    type QueryCacheMode = "InMemory" | "RegInline" | "PgFunc" | "Default";
    interface SCRAM extends AuthMethod {
        "transports": ConnectionTransport[];
    }
    interface Trust extends AuthMethod {
    }
    interface mTLS extends AuthMethod {
        "transports": ConnectionTransport[];
    }
}
export declare namespace $default {
    interface PaymentAmount extends base.Amount {
        "currency": PaymentCurrency;
    }
    interface PaymentCurrency extends base.Currency {
    }
    interface PaymentInvoice extends base.Timestamp, base.Event {
        "payedAt"?: Date | null;
        "amount": PaymentAmount;
        "account": string;
        "address": string;
        "privateKey": string;
    }
    interface PaymentEvmInvoice extends PaymentInvoice {
        "chainId": string;
        "transactionHash": string;
        "confirmedAt"?: Date | null;
    }
    interface PaymentOperation extends base.Timestamp {
        "amount": PaymentAmount;
        "account": string;
        "income": boolean;
        "contentId": string;
        "from": string;
        "to": string;
    }
    interface PaymentPlan extends std.$Object {
        "duration": edgedb.Duration;
        "name": string;
    }
    interface PaymentPlanConfiguration extends std.$Object {
        "cmsPlans": number;
        "cmsPubliations": number;
        "telegramApps": number;
        "telegramBots": number;
        "telegramChannels": number;
    }
}
export type PaymentAmount = $default.PaymentAmount;
export type PaymentCurrency = $default.PaymentCurrency;
export type PaymentInvoice = $default.PaymentInvoice;
export type PaymentEvmInvoice = $default.PaymentEvmInvoice;
export type PaymentOperation = $default.PaymentOperation;
export type PaymentPlan = $default.PaymentPlan;
export type PaymentPlanConfiguration = $default.PaymentPlanConfiguration;
export declare namespace ext {
    namespace ai {
        interface Model extends std.$Object {
        }
        interface TextGenerationModel extends Model {
        }
        interface AnthropicClaude3HaikuModel extends TextGenerationModel {
        }
        interface AnthropicClaude3OpusModel extends TextGenerationModel {
        }
        interface AnthropicClaude3SonnetModel extends TextGenerationModel {
        }
        interface ProviderConfig extends cfg.ConfigObject {
            "name": string;
            "display_name": string;
            "api_url": string;
            "client_id"?: string | null;
            "secret": string;
            "api_style": ProviderAPIStyle;
        }
        interface AnthropicProviderConfig extends ProviderConfig {
            "name": string;
            "display_name": string;
            "api_url": string;
            "api_style": ProviderAPIStyle;
        }
        type ChatParticipantRole = "System" | "User" | "Assistant" | "Tool";
        interface ChatPrompt extends std.$Object {
            "name": string;
            "messages": ChatPromptMessage[];
        }
        interface ChatPromptMessage extends std.$Object {
            "participant_role": ChatParticipantRole;
            "participant_name"?: string | null;
            "content": string;
        }
        interface Config extends cfg.ExtensionConfig {
            "indexer_naptime": edgedb.Duration;
            "providers": ProviderConfig[];
        }
        interface CustomProviderConfig extends ProviderConfig {
            "display_name": string;
            "api_style": ProviderAPIStyle;
        }
        type DistanceFunction = "Cosine" | "InnerProduct" | "L2";
        interface EmbeddingModel extends Model {
        }
        type IndexType = "HNSW";
        interface MistralEmbedModel extends EmbeddingModel {
        }
        interface MistralLargeModel extends TextGenerationModel {
        }
        interface MistralMediumModel extends TextGenerationModel {
        }
        interface MistralProviderConfig extends ProviderConfig {
            "name": string;
            "display_name": string;
            "api_url": string;
            "api_style": ProviderAPIStyle;
        }
        interface MistralSmallModel extends TextGenerationModel {
        }
        interface OpenAIGPT_3_5_TurboModel extends TextGenerationModel {
        }
        interface OpenAIGPT_4_TurboModel extends TextGenerationModel {
        }
        interface OpenAIProviderConfig extends ProviderConfig {
            "name": string;
            "display_name": string;
            "api_url": string;
            "api_style": ProviderAPIStyle;
        }
        interface OpenAITextEmbedding3LargeModel extends EmbeddingModel {
        }
        interface OpenAITextEmbedding3SmallModel extends EmbeddingModel {
        }
        interface OpenAITextEmbeddingAda002Model extends EmbeddingModel {
        }
        type ProviderAPIStyle = "OpenAI" | "Anthropic";
    }
    namespace pgvector {
        interface Config extends cfg.ExtensionConfig {
            "probes": number;
            "ef_search": number;
        }
    }
}
export declare namespace fts {
    type ElasticLanguage = "ara" | "bul" | "cat" | "ces" | "ckb" | "dan" | "deu" | "ell" | "eng" | "eus" | "fas" | "fin" | "fra" | "gle" | "glg" | "hin" | "hun" | "hye" | "ind" | "ita" | "lav" | "nld" | "nor" | "por" | "ron" | "rus" | "spa" | "swe" | "tha" | "tur" | "zho" | "edb_Brazilian" | "edb_ChineseJapaneseKorean";
    type Language = "ara" | "hye" | "eus" | "cat" | "dan" | "nld" | "eng" | "fin" | "fra" | "deu" | "ell" | "hin" | "hun" | "ind" | "gle" | "ita" | "nor" | "por" | "ron" | "rus" | "spa" | "swe" | "tur";
    type LuceneLanguage = "ara" | "ben" | "bul" | "cat" | "ces" | "ckb" | "dan" | "deu" | "ell" | "eng" | "est" | "eus" | "fas" | "fin" | "fra" | "gle" | "glg" | "hin" | "hun" | "hye" | "ind" | "ita" | "lav" | "lit" | "nld" | "nor" | "por" | "ron" | "rus" | "spa" | "srp" | "swe" | "tha" | "tur" | "edb_Brazilian" | "edb_ChineseJapaneseKorean" | "edb_Indian";
    type PGLanguage = "xxx_simple" | "ara" | "hye" | "eus" | "cat" | "dan" | "nld" | "eng" | "fin" | "fra" | "deu" | "ell" | "hin" | "hun" | "ind" | "gle" | "ita" | "lit" | "npi" | "nor" | "por" | "ron" | "rus" | "srp" | "spa" | "swe" | "tam" | "tur" | "yid";
    type Weight = "A" | "B" | "C" | "D";
}
export declare namespace schema {
    type AccessKind = "Select" | "UpdateRead" | "UpdateWrite" | "Delete" | "Insert";
    interface $Object extends std.BaseObject {
        "name": string;
        "internal": boolean;
        "builtin": boolean;
        "computed_fields"?: string[] | null;
    }
    interface SubclassableObject extends $Object {
        "abstract"?: boolean | null;
        "is_abstract"?: boolean | null;
        "final": boolean;
        "is_final": boolean;
    }
    interface InheritingObject extends SubclassableObject {
        "bases": InheritingObject[];
        "ancestors": InheritingObject[];
        "inherited_fields"?: string[] | null;
    }
    interface AnnotationSubject extends $Object {
        "annotations": Annotation[];
    }
    interface AccessPolicy extends InheritingObject, AnnotationSubject {
        "subject": ObjectType;
        "access_kinds": AccessKind[];
        "condition"?: string | null;
        "action": AccessPolicyAction;
        "expr"?: string | null;
        "errmessage"?: string | null;
    }
    type AccessPolicyAction = "Allow" | "Deny";
    interface Alias extends AnnotationSubject {
        "expr": string;
        "type"?: Type | null;
    }
    interface Annotation extends InheritingObject, AnnotationSubject {
        "inheritable"?: boolean | null;
    }
    interface Type extends SubclassableObject, AnnotationSubject {
        "expr"?: string | null;
        "from_alias"?: boolean | null;
        "is_from_alias"?: boolean | null;
    }
    interface PrimitiveType extends Type {
    }
    interface CollectionType extends PrimitiveType {
    }
    interface Array extends CollectionType {
        "element_type": Type;
        "dimensions"?: number[] | null;
    }
    interface ArrayExprAlias extends Array {
    }
    interface CallableObject extends AnnotationSubject {
        "params": Parameter[];
        "return_type"?: Type | null;
        "return_typemod"?: TypeModifier | null;
    }
    type Cardinality = "One" | "Many";
    interface VolatilitySubject extends $Object {
        "volatility"?: Volatility | null;
    }
    interface Cast extends AnnotationSubject, VolatilitySubject {
        "from_type"?: Type | null;
        "to_type"?: Type | null;
        "allow_implicit"?: boolean | null;
        "allow_assignment"?: boolean | null;
    }
    interface ConsistencySubject extends InheritingObject, AnnotationSubject {
        "constraints": Constraint[];
    }
    interface Constraint extends CallableObject, InheritingObject {
        "params": Parameter[];
        "expr"?: string | null;
        "subjectexpr"?: string | null;
        "finalexpr"?: string | null;
        "errmessage"?: string | null;
        "delegated"?: boolean | null;
        "except_expr"?: string | null;
        "subject"?: ConsistencySubject | null;
    }
    interface Delta extends $Object {
        "parents": Delta[];
    }
    interface Extension extends AnnotationSubject, $Object {
        "package": sys.ExtensionPackage;
    }
    interface Function extends CallableObject, VolatilitySubject {
        "preserves_optionality"?: boolean | null;
        "body"?: string | null;
        "language": string;
        "used_globals": Global[];
    }
    interface FutureBehavior extends $Object {
    }
    interface Global extends AnnotationSubject {
        "target"?: Type | null;
        "required"?: boolean | null;
        "cardinality"?: Cardinality | null;
        "expr"?: string | null;
        "default"?: string | null;
    }
    interface Index extends InheritingObject, AnnotationSubject {
        "expr"?: string | null;
        "except_expr"?: string | null;
        "params": Parameter[];
        "kwargs"?: {
            name: string;
            expr: string;
        }[] | null;
    }
    interface Pointer extends ConsistencySubject, AnnotationSubject {
        "cardinality"?: Cardinality | null;
        "required"?: boolean | null;
        "readonly"?: boolean | null;
        "default"?: string | null;
        "expr"?: string | null;
        "secret"?: boolean | null;
        "source"?: Source | null;
        "target"?: Type | null;
        "rewrites": Rewrite[];
    }
    interface Source extends $Object {
        "indexes": Index[];
        "pointers": Pointer[];
    }
    interface Link extends Pointer, Source {
        "target"?: ObjectType | null;
        "properties": Property[];
        "on_target_delete"?: TargetDeleteAction | null;
        "on_source_delete"?: SourceDeleteAction | null;
    }
    interface Migration extends AnnotationSubject, $Object {
        "parents": Migration[];
        "script": string;
        "message"?: string | null;
        "generated_by"?: MigrationGeneratedBy | null;
    }
    type MigrationGeneratedBy = "DevMode" | "DDLStatement";
    interface Module extends AnnotationSubject, $Object {
    }
    interface MultiRange extends CollectionType {
        "element_type": Type;
    }
    interface MultiRangeExprAlias extends MultiRange {
    }
    interface ObjectType extends Source, ConsistencySubject, InheritingObject, Type, AnnotationSubject {
        "union_of": ObjectType[];
        "intersection_of": ObjectType[];
        "access_policies": AccessPolicy[];
        "triggers": Trigger[];
        "compound_type": boolean;
        "is_compound_type": boolean;
        "links": Link[];
        "properties": Property[];
    }
    interface Operator extends CallableObject, VolatilitySubject {
        "operator_kind"?: OperatorKind | null;
        "abstract"?: boolean | null;
        "is_abstract"?: boolean | null;
    }
    type OperatorKind = "Infix" | "Postfix" | "Prefix" | "Ternary";
    interface Parameter extends $Object {
        "type": Type;
        "typemod": TypeModifier;
        "kind": ParameterKind;
        "num": number;
        "default"?: string | null;
    }
    type ParameterKind = "VariadicParam" | "NamedOnlyParam" | "PositionalParam";
    interface Property extends Pointer {
    }
    interface PseudoType extends InheritingObject, Type {
    }
    interface Range extends CollectionType {
        "element_type": Type;
    }
    interface RangeExprAlias extends Range {
    }
    interface Rewrite extends InheritingObject, AnnotationSubject {
        "subject": Pointer;
        "kind": TriggerKind;
        "expr": string;
    }
    type RewriteKind = "Update" | "Insert";
    interface ScalarType extends PrimitiveType, ConsistencySubject, AnnotationSubject {
        "default"?: string | null;
        "enum_values"?: string[] | null;
        "arg_values"?: string[] | null;
    }
    type SourceDeleteAction = "DeleteTarget" | "Allow" | "DeleteTargetIfOrphan";
    type TargetDeleteAction = "Restrict" | "DeleteSource" | "Allow" | "DeferredRestrict";
    interface Trigger extends InheritingObject, AnnotationSubject {
        "subject": ObjectType;
        "timing": TriggerTiming;
        "kinds": TriggerKind[];
        "scope": TriggerScope;
        "expr"?: string | null;
        "condition"?: string | null;
    }
    type TriggerKind = "Update" | "Delete" | "Insert";
    type TriggerScope = "All" | "Each";
    type TriggerTiming = "After" | "AfterCommitOf";
    interface Tuple extends CollectionType {
        "named": boolean;
        "element_types": TupleElement[];
    }
    interface TupleElement extends std.BaseObject {
        "type": Type;
        "name"?: string | null;
    }
    interface TupleExprAlias extends Tuple {
    }
    type TypeModifier = "SetOfType" | "OptionalType" | "SingletonType";
    type Volatility = "Immutable" | "Stable" | "Volatile";
}
export declare namespace sys {
    interface SystemObject extends schema.$Object {
    }
    interface ExternalObject extends SystemObject {
    }
    interface Database extends ExternalObject, schema.AnnotationSubject {
        "name": string;
    }
    interface ExtensionPackage extends SystemObject, schema.AnnotationSubject {
        "script": string;
        "version": {
            major: number;
            minor: number;
            stage: VersionStage;
            stage_no: number;
            local: string[];
        };
    }
    interface Role extends SystemObject, schema.InheritingObject, schema.AnnotationSubject {
        "name": string;
        "superuser": boolean;
        "is_superuser": boolean;
        "password"?: string | null;
        "member_of": Role[];
    }
    type TransactionIsolation = "RepeatableRead" | "Serializable";
    type VersionStage = "dev" | "alpha" | "beta" | "rc" | "final";
}
export interface types {
    "std": {
        "BaseObject": std.BaseObject;
        "Object": std.$Object;
        "Endian": std.Endian;
        "FreeObject": std.FreeObject;
        "JsonEmpty": std.JsonEmpty;
        "enc": {
            "Base64Alphabet": std.enc.Base64Alphabet;
        };
    };
    "base": {
        "Amount": base.Amount;
        "Timestamp": base.Timestamp;
        "Creator": base.Creator;
        "Currency": base.Currency;
        "Enabled": base.Enabled;
        "Event": base.Event;
        "Owner": base.Owner;
        "Platform": base.Platform;
        "SoftDeleteble": base.SoftDeleteble;
        "TimestampEvent": base.TimestampEvent;
        "Verified": base.Verified;
    };
    "cfg": {
        "ConfigObject": cfg.ConfigObject;
        "AbstractConfig": cfg.AbstractConfig;
        "AllowBareDDL": cfg.AllowBareDDL;
        "Auth": cfg.Auth;
        "AuthMethod": cfg.AuthMethod;
        "DatabaseConfig": cfg.DatabaseConfig;
        "BranchConfig": cfg.BranchConfig;
        "Config": cfg.Config;
        "ConnectionTransport": cfg.ConnectionTransport;
        "ExtensionConfig": cfg.ExtensionConfig;
        "InstanceConfig": cfg.InstanceConfig;
        "JWT": cfg.JWT;
        "Password": cfg.Password;
        "QueryCacheMode": cfg.QueryCacheMode;
        "SCRAM": cfg.SCRAM;
        "Trust": cfg.Trust;
        "mTLS": cfg.mTLS;
    };
    "default": {
        "PaymentAmount": $default.PaymentAmount;
        "PaymentCurrency": $default.PaymentCurrency;
        "PaymentInvoice": $default.PaymentInvoice;
        "PaymentEvmInvoice": $default.PaymentEvmInvoice;
        "PaymentOperation": $default.PaymentOperation;
        "PaymentPlan": $default.PaymentPlan;
        "PaymentPlanConfiguration": $default.PaymentPlanConfiguration;
    };
    "ext": {
        "ai": {
            "Model": ext.ai.Model;
            "TextGenerationModel": ext.ai.TextGenerationModel;
            "AnthropicClaude3HaikuModel": ext.ai.AnthropicClaude3HaikuModel;
            "AnthropicClaude3OpusModel": ext.ai.AnthropicClaude3OpusModel;
            "AnthropicClaude3SonnetModel": ext.ai.AnthropicClaude3SonnetModel;
            "ProviderConfig": ext.ai.ProviderConfig;
            "AnthropicProviderConfig": ext.ai.AnthropicProviderConfig;
            "ChatParticipantRole": ext.ai.ChatParticipantRole;
            "ChatPrompt": ext.ai.ChatPrompt;
            "ChatPromptMessage": ext.ai.ChatPromptMessage;
            "Config": ext.ai.Config;
            "CustomProviderConfig": ext.ai.CustomProviderConfig;
            "DistanceFunction": ext.ai.DistanceFunction;
            "EmbeddingModel": ext.ai.EmbeddingModel;
            "IndexType": ext.ai.IndexType;
            "MistralEmbedModel": ext.ai.MistralEmbedModel;
            "MistralLargeModel": ext.ai.MistralLargeModel;
            "MistralMediumModel": ext.ai.MistralMediumModel;
            "MistralProviderConfig": ext.ai.MistralProviderConfig;
            "MistralSmallModel": ext.ai.MistralSmallModel;
            "OpenAIGPT_3_5_TurboModel": ext.ai.OpenAIGPT_3_5_TurboModel;
            "OpenAIGPT_4_TurboModel": ext.ai.OpenAIGPT_4_TurboModel;
            "OpenAIProviderConfig": ext.ai.OpenAIProviderConfig;
            "OpenAITextEmbedding3LargeModel": ext.ai.OpenAITextEmbedding3LargeModel;
            "OpenAITextEmbedding3SmallModel": ext.ai.OpenAITextEmbedding3SmallModel;
            "OpenAITextEmbeddingAda002Model": ext.ai.OpenAITextEmbeddingAda002Model;
            "ProviderAPIStyle": ext.ai.ProviderAPIStyle;
        };
        "pgvector": {
            "Config": ext.pgvector.Config;
        };
    };
    "fts": {
        "ElasticLanguage": fts.ElasticLanguage;
        "Language": fts.Language;
        "LuceneLanguage": fts.LuceneLanguage;
        "PGLanguage": fts.PGLanguage;
        "Weight": fts.Weight;
    };
    "schema": {
        "AccessKind": schema.AccessKind;
        "Object": schema.$Object;
        "SubclassableObject": schema.SubclassableObject;
        "InheritingObject": schema.InheritingObject;
        "AnnotationSubject": schema.AnnotationSubject;
        "AccessPolicy": schema.AccessPolicy;
        "AccessPolicyAction": schema.AccessPolicyAction;
        "Alias": schema.Alias;
        "Annotation": schema.Annotation;
        "Type": schema.Type;
        "PrimitiveType": schema.PrimitiveType;
        "CollectionType": schema.CollectionType;
        "Array": schema.Array;
        "ArrayExprAlias": schema.ArrayExprAlias;
        "CallableObject": schema.CallableObject;
        "Cardinality": schema.Cardinality;
        "VolatilitySubject": schema.VolatilitySubject;
        "Cast": schema.Cast;
        "ConsistencySubject": schema.ConsistencySubject;
        "Constraint": schema.Constraint;
        "Delta": schema.Delta;
        "Extension": schema.Extension;
        "Function": schema.Function;
        "FutureBehavior": schema.FutureBehavior;
        "Global": schema.Global;
        "Index": schema.Index;
        "Pointer": schema.Pointer;
        "Source": schema.Source;
        "Link": schema.Link;
        "Migration": schema.Migration;
        "MigrationGeneratedBy": schema.MigrationGeneratedBy;
        "Module": schema.Module;
        "MultiRange": schema.MultiRange;
        "MultiRangeExprAlias": schema.MultiRangeExprAlias;
        "ObjectType": schema.ObjectType;
        "Operator": schema.Operator;
        "OperatorKind": schema.OperatorKind;
        "Parameter": schema.Parameter;
        "ParameterKind": schema.ParameterKind;
        "Property": schema.Property;
        "PseudoType": schema.PseudoType;
        "Range": schema.Range;
        "RangeExprAlias": schema.RangeExprAlias;
        "Rewrite": schema.Rewrite;
        "RewriteKind": schema.RewriteKind;
        "ScalarType": schema.ScalarType;
        "SourceDeleteAction": schema.SourceDeleteAction;
        "TargetDeleteAction": schema.TargetDeleteAction;
        "Trigger": schema.Trigger;
        "TriggerKind": schema.TriggerKind;
        "TriggerScope": schema.TriggerScope;
        "TriggerTiming": schema.TriggerTiming;
        "Tuple": schema.Tuple;
        "TupleElement": schema.TupleElement;
        "TupleExprAlias": schema.TupleExprAlias;
        "TypeModifier": schema.TypeModifier;
        "Volatility": schema.Volatility;
    };
    "sys": {
        "SystemObject": sys.SystemObject;
        "ExternalObject": sys.ExternalObject;
        "Database": sys.Database;
        "ExtensionPackage": sys.ExtensionPackage;
        "Role": sys.Role;
        "TransactionIsolation": sys.TransactionIsolation;
        "VersionStage": sys.VersionStage;
    };
}
export declare namespace helper {
    type LinkType = std.BaseObject | std.BaseObject[];
    export type propertyKeys<T> = {
        [k in keyof T]: NonNullable<T[k]> extends LinkType ? never : k;
    }[keyof T];
    export type linkKeys<T> = {
        [k in keyof T]: NonNullable<T[k]> extends LinkType ? k : never;
    }[keyof T];
    export type Props<T> = Pick<T, propertyKeys<T>>;
    export type Links<T> = Pick<T, linkKeys<T>>;
    export {};
}
