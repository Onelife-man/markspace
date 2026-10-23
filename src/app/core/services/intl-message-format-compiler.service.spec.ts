import { IntlMessageFormatCompilerService } from "./intl-message-format-compiler.service";
import { TestBed } from "@angular/core/testing";

describe("IntlMessageFormatCompilerService", () => {
  let service: IntlMessageFormatCompilerService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(IntlMessageFormatCompilerService);
  });

  it("should be created", () => {
    expect(service).toBeTruthy();
  });
});
