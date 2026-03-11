// helpers/menu.helpers.js

function cleanVariants(variants = []) {
  return variants.map(v => ({
    name:      v.name,
    price:     Number(v.price),
    isDefault: !!v.isDefault
  }));
}

function cleanAddonGroups(addonGroups = []) {
  return addonGroups.map(g => {
    const minAllowed = Number(g.minAllowed ?? 0);
    const maxAllowed = Number(g.maxAllowed ?? 0);

    if (maxAllowed < minAllowed) {
      throw new Error(`Addon group "${g.name}" has maxAllowed < minAllowed`);
    }

    return {
      name:       g.name,
      minAllowed,
      maxAllowed,
      required:   !!g.required,
      items: {
        create: (g.items || []).map(ai => ({
          name:  ai.name,
          price: Number(ai.price)
        }))
      }
    };
  });
}

module.exports = { cleanVariants, cleanAddonGroups };