import { leadRepository } from '../repositories/lead.repository.js';
import { packageRepository } from '../repositories/package.repository.js';

export const SEARCH_ENTITIES = {
  LEAD: 'LEAD',
  PACKAGE: 'PACKAGE',
};

export const SEARCH_ENTITY_LABELS = {
  LEAD: 'Leads & Customers',
  PACKAGE: 'Tour Packages',
};

export const searchService = {
  async search(query) {
    const normalizedQuery = query.trim().toLowerCase();

    // 1. Search Leads
    let leadItems = [];
    try {
      const leads = await leadRepository.searchLeads(normalizedQuery, 5);
      leadItems = leads.map((lead) => ({
        id: lead._id.toString(),
        label: `${lead.name} — ${lead.phone}`,
        subtitle: lead.destination || '',
        status: lead.status,
        href: `/leads/${lead._id}`,
      }));
    } catch {
      // fallback search
      try {
        const { Lead } = await import('../models/lead.model.js');
        const regex = new RegExp(normalizedQuery, 'i');
        const leads = await Lead.find({
          $or: [
            { name: regex },
            { phone: regex },
            { destination: regex },
          ],
        })
          .limit(5)
          .select('name phone destination status')
          .lean();
        leadItems = leads.map((lead) => ({
          id: lead._id.toString(),
          label: `${lead.name} — ${lead.phone}`,
          subtitle: lead.destination || '',
          status: lead.status,
          href: `/leads/${lead._id}`,
        }));
      } catch {
        // fail silently
      }
    }

    // 2. Search Packages
    let packageItems = [];
    try {
      const packages = await packageRepository.searchPackages(normalizedQuery, 5);
      packageItems = packages.map((p) => ({
        id: p._id.toString(),
        label: p.name,
        subtitle: `${p.category} · ${p.duration?.nights || 0}N/${p.duration?.days || 1}D`,
        status: p.status,
        href: `/packages?search=${encodeURIComponent(p.name)}`,
      }));
    } catch {
      try {
        const { Package } = await import('../models/package.model.js');
        const regex = new RegExp(normalizedQuery, 'i');
        const packages = await Package.find({
          $or: [
            { name: regex },
            { startingLocation: regex },
            { category: regex },
          ],
        })
          .limit(5)
          .select('name category duration status')
          .lean();
        packageItems = packages.map((p) => ({
          id: p._id.toString(),
          label: p.name,
          subtitle: `${p.category} · ${p.duration?.nights || 0}N/${p.duration?.days || 1}D`,
          status: p.status,
          href: `/packages?search=${encodeURIComponent(p.name)}`,
        }));
      } catch {
        // fail silently
      }
    }

    const results = [
      {
        entity: SEARCH_ENTITIES.LEAD,
        label: SEARCH_ENTITY_LABELS.LEAD,
        items: leadItems,
        total: leadItems.length,
      },
      {
        entity: SEARCH_ENTITIES.PACKAGE,
        label: SEARCH_ENTITY_LABELS.PACKAGE,
        items: packageItems,
        total: packageItems.length,
      },
    ];

    const totalResults = results.reduce((sum, r) => sum + r.total, 0);

    return {
      query: normalizedQuery,
      results,
      totalResults,
    };
  },
};
