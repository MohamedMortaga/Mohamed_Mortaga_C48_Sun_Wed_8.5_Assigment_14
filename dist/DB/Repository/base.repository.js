"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DbRepository = void 0;
class DbRepository {
    model;
    constructor(model) {
        this.model = model;
    }
    async create({ docs, options, }) {
        return await this.model.create(docs, options);
    }
    async createOne({ doc, options, }) {
        const [result] = await this.model.create([doc], options);
        return result;
    }
    async findOne({ filter = {}, projection, options, }) {
        const query = this.model.findOne(filter, projection, options);
        if (options?.populate) {
            query.populate(options.populate);
        }
        if (options?.lean) {
            query.lean();
        }
        const result = await query.exec();
        return result;
    }
    async findById({ id, projection, options, }) {
        const query = this.model.findById(id, projection, options);
        if (options?.populate) {
            query.populate(options.populate);
        }
        if (options?.lean) {
            query.lean();
        }
        const result = await query.exec();
        return result;
    }
    async findAndCountAllDoc({ filter = {}, projection, options, pagination = { limit: 5, page: 1 }, }) {
        const query = this.model.find(filter, projection, options);
        if (options?.populate) {
            query.populate(options.populate);
        }
        if (options?.lean) {
            query.lean();
        }
        if (pagination) {
            const { limit = 5, page = 1 } = pagination;
            const skip = (page - 1) * limit;
            query.skip(skip);
            query.limit(limit);
        }
        return {
            docs: await query.exec(),
            count: await this.model.countDocuments(filter),
        };
    }
    async updateOne({ filter, update, options, }) {
        return await this.model.updateOne(filter, update, options);
    }
    async deleteOne({ filter, }) {
        return await this.model.deleteOne(filter);
    }
}
exports.DbRepository = DbRepository;
