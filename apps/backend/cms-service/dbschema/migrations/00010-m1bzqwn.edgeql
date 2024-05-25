CREATE MIGRATION m1bzqwngivzd4m3qxbkwkhjyyy2hiyweluqymtf73eox275w7mr45q
    ONTO m1tlpcunbd3awjucvf4joajmbrk27hm7zpgyh725l42whh33rr5cvq
{
  ALTER TYPE default::Content EXTENDING base::SoftDeleteble LAST;
};
