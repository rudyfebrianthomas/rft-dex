import { fetchPokemonFullDetail } from '@/lib/pokeapi-detail';

describe('lib/pokeapi-detail', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('maps complete Pokemon species, stats, abilities, type matchups, chain, encounters, and moves', async () => {
    globalThis.fetch = jest.fn().mockImplementation((url: string) => {
      if (url.includes('/pokemon-species/25/')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            id: 25,
            name: 'pikachu',
            capture_rate: 190,
            base_happiness: 50,
            hatch_counter: 10,
            gender_rate: 4,
            is_baby: false,
            is_legendary: false,
            is_mythical: false,
            has_gender_differences: true,
            forms_switchable: false,
            generation: { name: 'generation-i', url: '' },
            growth_rate: { name: 'medium', url: '' },
            color: { name: 'yellow', url: '' },
            shape: { name: 'quadruped', url: '' },
            habitat: { name: 'forest', url: '' },
            egg_groups: [{ name: 'ground', url: '' }, { name: 'fairy', url: '' }],
            genera: [{ genus: 'Mouse Pokémon', language: { name: 'en', url: '' } }],
            names: [{ name: 'Pikachu', language: { name: 'en', url: '' } }],
            flavor_text_entries: [
              {
                flavor_text: 'Stores electricity\fin cheeks.',
                language: { name: 'en', url: '' },
                version: { name: 'red', url: '' },
              },
              {
                flavor_text: 'Keeps static in cheeks.',
                language: { name: 'en', url: '' },
                version: { name: 'scarlet', url: '' },
              },
            ],
            pokedex_numbers: [{ entry_number: 25, pokedex: { name: 'national', url: '' } }],
            evolution_chain: { url: 'https://pokeapi.co/api/v2/evolution-chain/10/' },
            varieties: [
              { is_default: true, pokemon: { name: 'pikachu', url: 'https://pokeapi.co/api/v2/pokemon/25/' } },
            ],
          }),
        } as Response);
      }

      if (url.includes('/pokemon/pikachu/')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            id: 25,
            name: 'pikachu',
            base_experience: 112,
            height: 4,
            weight: 60,
            abilities: [
              { ability: { name: 'static', url: 'https://pokeapi.co/api/v2/ability/9/' }, is_hidden: false, slot: 1 },
              { ability: { name: 'lightning-rod', url: 'https://pokeapi.co/api/v2/ability/31/' }, is_hidden: true, slot: 3 },
            ],
            forms: [{ name: 'pikachu', url: 'https://pokeapi.co/api/v2/pokemon-form/25/' }],
            held_items: [{ item: { name: 'light-ball', url: '' }, version_details: [{ rarity: 5, version: { name: 'red', url: '' } }] }],
            moves: [
              {
                move: { name: 'thunderbolt', url: '' },
                version_group_details: [
                  {
                    level_learned_at: 26,
                    move_learn_method: { name: 'level-up', url: '' },
                    version_group: { name: 'scarlet-violet', url: '' },
                  },
                ],
              },
            ],
            sprites: {
              front_default: 'https://img/25.png',
              front_shiny: 'https://img/shiny/25.png',
              front_female: 'https://img/female/25.png',
              front_shiny_female: null,
            },
            cries: { latest: 'https://cries/25.ogg', legacy: null },
            stats: [{ base_stat: 35, effort: 0, stat: { name: 'hp', url: '' } }],
            types: [{ slot: 1, type: { name: 'electric', url: '' } }],
          }),
        } as Response);
      }

      if (url.includes('/evolution-chain/10/')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            chain: {
              species: { name: 'pichu', url: 'https://pokeapi.co/api/v2/pokemon-species/172/' },
              evolution_details: [],
              evolves_to: [
                {
                  species: { name: 'pikachu', url: 'https://pokeapi.co/api/v2/pokemon-species/25/' },
                  evolution_details: [{ trigger: { name: 'level-up', url: '' }, min_happiness: 160 }],
                  evolves_to: [],
                },
              ],
            },
          }),
        } as Response);
      }

      if (url.includes('/pokemon/25/encounters')) {
        return Promise.resolve({
          ok: true,
          json: async () => [
            {
              location_area: { name: 'viridian-forest-area', url: '' },
              version_details: [
                { version: { name: 'red', url: '' } },
                { version: { name: 'scarlet', url: '' } },
              ],
            },
          ],
        } as Response);
      }

      if (url.includes('/ability/9/')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            effect_entries: [{ short_effect: 'May paralyze on contact.', language: { name: 'en', url: '' } }],
            flavor_text_entries: [],
          }),
        } as Response);
      }

      if (url.includes('/type/electric/')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            name: 'electric',
            damage_relations: {
              double_damage_from: [{ name: 'ground', url: '' }],
              half_damage_from: [{ name: 'electric', url: '' }, { name: 'flying', url: '' }],
              no_damage_from: [],
            },
          }),
        } as Response);
      }

      if (url.includes('/pokemon-form/25/')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            id: 25,
            name: 'pikachu',
            form_name: '',
            is_default: true,
            is_battle_only: false,
            is_mega: false,
            sprites: { front_default: 'https://img/25.png' },
          }),
        } as Response);
      }

      return Promise.resolve({ ok: false, status: 404 } as Response);
    });

    const detail = await fetchPokemonFullDetail(25);
    expect(detail.name).toBe('Pikachu');
    expect(detail.dexNumber).toBe('#0025');
    expect(detail.heightMeters).toBe(0.4);
    expect(detail.weightKg).toBe(6.0);
    expect(detail.abilities).toHaveLength(2);
    expect(detail.abilities[0].effect).toBe('May paralyze on contact.');
    expect(detail.weaknesses).toEqual([{ typeName: 'ground', multiplier: 2 }]);
    expect(detail.resistances.map((r) => r.typeName)).toEqual(['flying', 'electric']);
    expect(detail.flavorEntries[0].version).toBe('scarlet');
    expect(detail.encounters[0].areaLabel).toBe('Viridian Forest');
    expect(detail.evolutionChain?.evolvesTo[0].triggerLabel).toContain('Friendship');
    expect(detail.cries.latest).toBe('https://cries/25.ogg');
  });

  it('throws when primary species fetch fails', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({ ok: false, status: 404 } as Response);
    await expect(fetchPokemonFullDetail(9999)).rejects.toThrow('PokeAPI request failed (404)');
  });
});
