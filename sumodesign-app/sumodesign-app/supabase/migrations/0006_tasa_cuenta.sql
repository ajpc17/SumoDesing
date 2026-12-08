-- SumoDesign · Pagos con tasa del día (Bs.) y Mi cuenta.
alter table talleres add column if not exists tasa_bs numeric(12,2) not null default 934.29;
