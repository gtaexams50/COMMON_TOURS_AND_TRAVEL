import { searchService } from '../services/search.service.js';
import { sendSuccess } from '../utils/api-response.js';

export const searchController = {
  async search(req, res) {
    const { q } = req.validatedQuery;
    const data = await searchService.search(q);
    return sendSuccess(res, {
      message: 'Search completed',
      data,
    });
  },
};
