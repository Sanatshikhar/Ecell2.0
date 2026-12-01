import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import IdeathonRegistration from "./IdeathonRegistration";
import { executeWithFailover } from "../../lib/pocketbase";

jest.mock("../../lib/pocketbase", () => ({
  executeWithFailover: jest.fn()
}));

const createMockCollection = ({ getList, create }) => ({
  collection: jest.fn(() => ({
    getList: getList || jest.fn().mockResolvedValue({ items: [] }),
    create: create || jest.fn().mockResolvedValue({ id: "rec_123" })
  }))
});

const renderIdeathon = () =>
  render(
    <MemoryRouter>
      <IdeathonRegistration />
    </MemoryRouter>
  );

const openRegistrationTab = () => {
  fireEvent.click(screen.getByRole("button", { name: /start registration/i }));
};

const fillStep1 = (overrides = {}) => {
  const values = {
    fullName: "Ada Lovelace",
    email: "ada@gmail.com",
    phone: "9876543210",
    studentId: "2141019284",
    branch: "Computer Science and Engineering (CSE)",
    yearOfStudy: "2nd Year",
    classShift: "8:00 AM to 1:00 PM",
    ...overrides
  };

  fireEvent.change(screen.getByLabelText(/full name/i), {
    target: { value: values.fullName }
  });
  fireEvent.change(screen.getByLabelText(/email address/i), {
    target: { value: values.email }
  });
  fireEvent.change(screen.getByLabelText(/phone number/i), {
    target: { value: values.phone }
  });
  fireEvent.change(screen.getByLabelText(/student registration id/i), {
    target: { value: values.studentId }
  });
  fireEvent.change(screen.getByLabelText(/department \/ branch/i), {
    target: { value: values.branch }
  });

  if (values.yearOfStudy) {
    fireEvent.click(screen.getByRole("button", { name: values.yearOfStudy }));
  }

  if (values.classShift) {
    fireEvent.click(screen.getByRole("radio", { name: new RegExp(values.classShift, "i") }));
  }
};

describe("IdeathonRegistration", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    window.scrollTo = jest.fn();
    Element.prototype.scrollIntoView = jest.fn();
    window.matchMedia = jest.fn().mockImplementation((query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: jest.fn(),
      removeListener: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn()
    }));
    global.IntersectionObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  });

  test("uses Email Address label without College Email wording and renders 3rd Dec class shift options", async () => {
    renderIdeathon();

    expect(screen.queryByText(/2-step express pathway/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/perks that accelerate you/i)).not.toBeInTheDocument();

    openRegistrationTab();

    expect(await screen.findByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.queryByText(/college email address/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/university email preferred/i)).not.toBeInTheDocument();

    expect(screen.getByText(/class shift on 3rd december/i)).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /8:00 AM to 1:00 PM/i })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /1:50 PM to 6:50 PM/i })).toBeInTheDocument();
  });

  test("requires class shift selection before proceeding to Step 2", async () => {
    renderIdeathon();
    openRegistrationTab();
    await screen.findByLabelText(/full name/i);

    fillStep1({ classShift: "" });
    fireEvent.click(screen.getByRole("button", { name: /next: final verification/i }));

    expect(
      await screen.findByRole("button", { name: /please select your class shift on 3rd december\./i })
    ).toBeInTheDocument();
    expect(executeWithFailover).not.toHaveBeenCalled();
  });

  test("blocks duplicate email from PocketBase (case-insensitive) and ignores substring-only matches", async () => {
    const getListMock = jest.fn().mockResolvedValue({
      items: [
        {
          id: "rec_other",
          email: "bada@gmail.com",
          studentId: "9999999999",
          phone: "9999999999"
        },
        {
          id: "rec_dup",
          email: "Ada@Gmail.com",
          studentId: "8888888888",
          phone: "8888888888"
        }
      ]
    });

    executeWithFailover.mockImplementation((operation) =>
      operation(createMockCollection({ getList: getListMock }), { signal: undefined })
    );

    renderIdeathon();
    openRegistrationTab();
    await screen.findByLabelText(/full name/i);

    fillStep1({ email: "ada@gmail.com" });
    fireEvent.click(screen.getByRole("button", { name: /next: final verification/i }));

    expect(
      await screen.findByText("You have already registered.")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /you have already registered with this email address\./i })
    ).toBeInTheDocument();
    expect(screen.queryByText(/official participant pass preview/i)).not.toBeInTheDocument();
  });

  test("allows advancing when PocketBase only returns a non-exact substring match", async () => {
    const getListMock = jest.fn().mockResolvedValue({
      items: [
        {
          id: "rec_sub",
          email: "bada@gmail.com",
          studentId: "12141019284",
          phone: "9876543219"
        }
      ]
    });

    executeWithFailover.mockImplementation((operation) =>
      operation(createMockCollection({ getList: getListMock }), { signal: undefined })
    );

    renderIdeathon();
    openRegistrationTab();
    await screen.findByLabelText(/full name/i);

    fillStep1();
    fireEvent.click(screen.getByRole("button", { name: /next: final verification/i }));

    expect(await screen.findByText(/official participant pass preview/i)).toBeInTheDocument();
    expect(screen.getByText("8:00 AM to 1:00 PM")).toBeInTheDocument();
  });

  test("blocks duplicate studentId and formatted phone from PocketBase", async () => {
    const getListMock = jest.fn().mockResolvedValue({
      items: [
        {
          id: "rec_existing",
          email: "someone.else@gmail.com",
          studentId: "2141019abc",
          phone: "98765 43210"
        }
      ]
    });

    executeWithFailover.mockImplementation((operation) =>
      operation(createMockCollection({ getList: getListMock }), { signal: undefined })
    );

    renderIdeathon();
    openRegistrationTab();
    await screen.findByLabelText(/full name/i);

    fillStep1({
      studentId: " 2141019ABC ",
      phone: "+91 9876543210"
    });
    fireEvent.click(screen.getByRole("button", { name: /next: final verification/i }));

    expect(
      await screen.findByText("You have already registered.")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: /you have already registered with this student registration id\./i
      })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: /you have already registered with this phone number\./i
      })
    ).toBeInTheDocument();
  });

  test("blocks progression when PocketBase duplicate check fails due to network error", async () => {
    executeWithFailover.mockRejectedValue(new Error("Network error"));

    renderIdeathon();
    openRegistrationTab();
    await screen.findByLabelText(/full name/i);

    fillStep1();
    fireEvent.click(screen.getByRole("button", { name: /next: final verification/i }));

    expect(
      await screen.findByText(/could not verify registration status with the database/i)
    ).toBeInTheDocument();
    expect(screen.queryByText(/official participant pass preview/i)).not.toBeInTheDocument();
  });

  test("handles PocketBase unique constraint error on create by returning to Step 1", async () => {
    const getListMock = jest.fn().mockResolvedValue({ items: [] });
    const pbUniqueError = Object.assign(new Error("Failed to create record."), {
      status: 400,
      data: {
        data: {
          email: { code: "validation_not_unique", message: "Value must be unique." }
        }
      }
    });
    const createMock = jest.fn().mockRejectedValue(pbUniqueError);

    executeWithFailover.mockImplementation((operation) =>
      operation(createMockCollection({ getList: getListMock, create: createMock }), {
        signal: undefined
      })
    );

    renderIdeathon();
    openRegistrationTab();
    await screen.findByLabelText(/full name/i);

    fillStep1({ classShift: "1:50 PM to 6:50 PM" });
    fireEvent.click(screen.getByRole("button", { name: /next: final verification/i }));

    expect(await screen.findByText(/official participant pass preview/i)).toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /lock in registration/i }));

    expect(
      await screen.findByText("You have already registered.")
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", {
        name: /you have already registered with this email address\./i
      })
    ).toBeInTheDocument();
    expect(screen.queryByText(/pass locked in!/i)).not.toBeInTheDocument();
  });

  test("submits classShift and normalized identifiers to PocketBase when unique", async () => {
    const getListMock = jest.fn().mockResolvedValue({ items: [] });
    const createMock = jest.fn().mockResolvedValue({ id: "rec_new" });

    executeWithFailover.mockImplementation((operation) =>
      operation(createMockCollection({ getList: getListMock, create: createMock }), {
        signal: undefined
      })
    );

    renderIdeathon();
    openRegistrationTab();
    await screen.findByLabelText(/full name/i);

    fillStep1({
      email: "  Ada.Lovelace@Gmail.com ",
      phone: "+91 98765 43210",
      studentId: " 2141019abc ",
      classShift: "1:50 PM to 6:50 PM"
    });
    fireEvent.click(screen.getByRole("button", { name: /next: final verification/i }));

    expect(await screen.findByText(/official participant pass preview/i)).toBeInTheDocument();
    expect(screen.getByText("1:50 PM to 6:50 PM")).toBeInTheDocument();
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /lock in registration/i }));

    expect(await screen.findByText(/pass locked in!/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /view overview/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /back to e-cell home/i })).not.toBeInTheDocument();
    expect(getListMock).toHaveBeenCalledTimes(2);
    expect(createMock).toHaveBeenCalledTimes(1);
    expect(createMock.mock.calls[0][0]).toMatchObject({
      email: "ada.lovelace@gmail.com",
      phone: "9876543210",
      studentId: "2141019ABC",
      classShift: "1:50 PM to 6:50 PM"
    });
  });
});
