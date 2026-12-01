import wizard from "hmpo-form-wizard";
import { ConsentController } from "./consent.js";

describe("consent controller", () => {
  const consentController = new ConsentController({
    route: "/test"
  });

  let req;
  let res;
  let next;
  let sandbox;

  beforeEach(() => {
    sandbox = sinon.createSandbox();
    const setup = setupDefaultMocks();
    req = setup.req;
    res = setup.res;
    next = setup.next;
  });
  afterEach(() => sandbox.restore());

  it("should be an instance of wizard.Controller", () => {
    expect(consentController).to.be.an.instanceOf(wizard.Controller);
  });

  it("should call the next method when posted to", async () => {
    await consentController.saveValues(req, res, next);

    expect(next).to.have.been.called;
  });
});
