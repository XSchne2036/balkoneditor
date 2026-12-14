import { test, expect } from 'bun:test';
import { normalizeLicenseDomains } from './license-domains';
test('Hersteller geben bis zu drei Domains pro Lizenz an',()=>{expect(normalizeLicenseDomains(['a.de','b.de','c.de'])).toEqual(['a.de','b.de','c.de']);expect(()=>normalizeLicenseDomains(['a.de','b.de','c.de','d.de'])).toThrow()});
test('Domainangabe ist erforderlich und enthält keine Seitenpfade',()=>{expect(()=>normalizeLicenseDomains([])).toThrow();expect(()=>normalizeLicenseDomains(['a.de/private'])).toThrow();expect(()=>normalizeLicenseDomains(['localhost'])).toThrow()});
test('Domains werden vereinheitlicht, www und doppelte Angaben zählen nicht mehrfach',()=>{expect(normalizeLicenseDomains(['https://WWW.Example.com/','example.com','bücher.de'])).toEqual(['example.com','xn--bcher-kva.de'])});
