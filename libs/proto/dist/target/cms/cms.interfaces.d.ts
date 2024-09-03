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
        "currency": Currency;
        "value": string;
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
    interface Amount extends std.$Object {
        "currency": Currency;
        "value": number;
    }
    interface Content extends base.Timestamp, base.SoftDeleteble {
        "versionId": string;
        "raw": unknown;
        "next"?: string | null;
        "prev"?: string | null;
    }
    interface Currency extends std.$Object {
        "name": string;
        "symbol": string;
    }
    interface Language extends std.$Object {
        "name": string;
        "slug": string;
    }
    interface MessageContent extends base.Timestamp, base.SoftDeleteble {
        "text"?: string | null;
        "url"?: string | null;
        "content": Content;
        "prev"?: string | null;
    }
    interface Plan extends base.Timestamp, base.Event, base.SoftDeleteble {
        "name": string;
        "channelId": string;
        "publications": Publication[];
        "archivedPublications": Publication[];
        "archivedPublicationsCount": number;
        "createdPublications": Publication[];
        "createdPublicationsCount": number;
        "planedPublications": Publication[];
        "planedPublicationsCount": number;
        "publishedPublications": Publication[];
        "publishedPublicationsCount": number;
        "totalPublicationsCount": number;
    }
    type Platform = "Telegram";
    interface Publication extends base.Timestamp, base.Event, base.SoftDeleteble {
        "content"?: Content | null;
        "plan": Plan;
        "status": PublicationStatus;
        "postId"?: string | null;
        "channelId"?: string | null;
        "orders": PublicationActionOrder[];
        "archivedOrders": PublicationActionOrder[];
        "archivedOrdersCount": number;
        "canceledOrders": PublicationActionOrder[];
        "canceledOrdersCount": number;
        "completedOrders": PublicationActionOrder[];
        "completedOrdersCount": number;
        "createdOrders": PublicationActionOrder[];
        "createdOrdersCount": number;
        "jobs": PublicationJob[];
        "processedOrders": PublicationActionOrder[];
        "processedOrdersCount": number;
        "totalOrdersCount": number;
    }
    interface PublicationActionOrder extends base.Timestamp, base.Event, base.SoftDeleteble {
        "publication": Publication;
        "count": number;
        "status": PublicationActionOrderStatus;
        "executions": PublicationActionOrderExecution[];
        "archivedExecutions": PublicationActionOrderExecution[];
        "canceledExecutions": PublicationActionOrderExecution[];
        "completedExecutions": PublicationActionOrderExecution[];
        "createdExecutions": PublicationActionOrderExecution[];
        "processedExecutions": PublicationActionOrderExecution[];
        "archivedExecutionsCount": number;
        "canceledExecutionsCount": number;
        "completed": boolean;
        "completedExecutionsCount": number;
        "createdExecutionsCount": number;
        "processedExecutionsCount": number;
        "totalExecutionsCount": number;
        "price"?: Amount | null;
        "processedExecutionsAmount"?: number | null;
    }
    interface PublicationActionOrderExecution extends base.Timestamp, base.Event, base.SoftDeleteble {
        "status": PublicationActionOrderStatus;
        "telegramAppId": string;
        "order"?: PublicationActionOrder | null;
    }
    type PublicationActionOrderStatus = "Archived" | "Created" | "Processed" | "Completed" | "Canceled";
    interface PublicationChannel extends std.$Object {
        "settings": PublicationChannelSetting[];
        "tags": Tag[];
        "channel": string;
    }
    interface PublicationChannelSetting extends base.Event {
        "verifiable": boolean;
    }
    interface PublicationEmoji extends base.Timestamp, base.SoftDeleteble {
        "emoji": string;
    }
    interface PublicationEmojisOrder extends PublicationActionOrder {
        "emoji": PublicationEmoji;
    }
    interface PublicationJob extends base.Timestamp, base.Event, base.SoftDeleteble {
        "publication"?: Publication | null;
        "jobId": string;
    }
    interface PublicationJoinsOrder extends PublicationActionOrder {
    }
    type PublicationStatus = "Archived" | "Created" | "Planed" | "Published";
    interface PublicationViewsOrder extends PublicationActionOrder {
    }
    interface Tag extends std.$Object {
        "language": Language;
        "name": string;
        "slug": string;
    }
}
export type Amount = $default.Amount;
export type Content = $default.Content;
export type Currency = $default.Currency;
export type Language = $default.Language;
export type MessageContent = $default.MessageContent;
export type Plan = $default.Plan;
export type Platform = $default.Platform;
export type Publication = $default.Publication;
export type PublicationActionOrder = $default.PublicationActionOrder;
export type PublicationActionOrderExecution = $default.PublicationActionOrderExecution;
export type PublicationActionOrderStatus = $default.PublicationActionOrderStatus;
export type PublicationChannel = $default.PublicationChannel;
export type PublicationChannelSetting = $default.PublicationChannelSetting;
export type PublicationEmoji = $default.PublicationEmoji;
export type PublicationEmojisOrder = $default.PublicationEmojisOrder;
export type PublicationJob = $default.PublicationJob;
export type PublicationJoinsOrder = $default.PublicationJoinsOrder;
export type PublicationStatus = $default.PublicationStatus;
export type PublicationViewsOrder = $default.PublicationViewsOrder;
export type Tag = $default.Tag;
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
        "Amount": $default.Amount;
        "Content": $default.Content;
        "Currency": $default.Currency;
        "Language": $default.Language;
        "MessageContent": $default.MessageContent;
        "Plan": $default.Plan;
        "Platform": $default.Platform;
        "Publication": $default.Publication;
        "PublicationActionOrder": $default.PublicationActionOrder;
        "PublicationActionOrderExecution": $default.PublicationActionOrderExecution;
        "PublicationActionOrderStatus": $default.PublicationActionOrderStatus;
        "PublicationChannel": $default.PublicationChannel;
        "PublicationChannelSetting": $default.PublicationChannelSetting;
        "PublicationEmoji": $default.PublicationEmoji;
        "PublicationEmojisOrder": $default.PublicationEmojisOrder;
        "PublicationJob": $default.PublicationJob;
        "PublicationJoinsOrder": $default.PublicationJoinsOrder;
        "PublicationStatus": $default.PublicationStatus;
        "PublicationViewsOrder": $default.PublicationViewsOrder;
        "Tag": $default.Tag;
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
