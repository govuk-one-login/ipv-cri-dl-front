import Controller from "hmpo-form-wizard/lib/controller/index.js";
import { logError } from "../../../utils/logger.js";

export class ConsentController extends Controller {
  async saveValues(req, res, next) {
    try {
      return next();
    } catch (err) {
      logError(req, err, { message: "consent: request failed" });
      return next(err);
    }
  }
}
