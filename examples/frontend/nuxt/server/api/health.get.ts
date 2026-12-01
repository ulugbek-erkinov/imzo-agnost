import { defineEventHandler } from 'h3';
import { imzo, reply } from '../utils/imzo';

export default defineEventHandler(async (event) => reply(event, await imzo.health()));
