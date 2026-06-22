import { describe, expect, it, jest } from "@jest/globals";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import CodeInput from "./CodeInput";

describe("CodeInput", () => {
  it("renders the textarea, language select, focus checkboxes, and submit button", () => {
    render(<CodeInput onSubmit={jest.fn()} loading={false} />);
    expect(screen.getByLabelText(/code/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/language/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/security/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/performance/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /review/i })).toBeInTheDocument();
  });

  it("submits the entered code, selected language, and checked focus areas", async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();
    render(<CodeInput onSubmit={onSubmit} loading={false} />);

    await user.type(screen.getByLabelText(/code/i), "print('hi')");
    await user.selectOptions(screen.getByLabelText(/language/i), "python");
    await user.click(screen.getByLabelText(/security/i));
    await user.click(screen.getByRole("button", { name: /review/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      code: "print('hi')",
      language: "python",
      focus: ["security"],
    });
  });

  it("disables the submit button while loading", () => {
    render(<CodeInput onSubmit={jest.fn()} loading={true} />);
    expect(screen.getByRole("button", { name: /review/i })).toBeDisabled();
  });

  it("disables the submit button when the code is empty", () => {
    render(<CodeInput onSubmit={jest.fn()} loading={false} />);
    expect(screen.getByRole("button", { name: /review/i })).toBeDisabled();
  });

  it("populates the textarea and infers the language from an uploaded file", async () => {
    const user = userEvent.setup();
    render(<CodeInput onSubmit={jest.fn()} loading={false} />);

    const file = new File(["def add(a, b):\n    return a + b"], "add.py", { type: "text/plain" });
    await user.upload(screen.getByLabelText(/upload/i), file);

    await waitFor(() => {
      expect(screen.getByLabelText(/code/i)).toHaveValue("def add(a, b):\n    return a + b");
    });
    expect(screen.getByLabelText(/language/i)).toHaveValue("python");
  });
});
