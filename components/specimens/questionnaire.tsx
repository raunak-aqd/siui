"use client";

import { useId, useState, type FormEvent } from "react";

import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@/components/ui/questionnaire";
import { CircleCheck, FileCheck2, TriangleAlertIcon } from "@/lib/icons";

import styles from "./questionnaire.module.css";

const questions = [
  {
    name: "scope",
    required: true,
    prompt: "What should Legal review?",
    description: "Required. Choose a scope or enter your own.",
    choices: [
      { value: "terms", label: "Renewal terms", detail: "Review the full draft, including any changes to the current agreement." },
      { value: "pricing", label: "Pricing and term", detail: "Check the revised fees, renewal date, and notice period." },
    ],
    inputLabel: "Other review scope",
    error: "Choose a review scope or enter one to continue.",
  },
  {
    name: "documents",
    required: false,
    multiple: true,
    prompt: "Which documents are ready?",
    description: "Optional. Select every file you can share with Legal.",
    choices: [
      { value: "renewal", label: "Draft renewal" },
      { value: "agreement", label: "Signed services agreement and amendments" },
      { value: "order", label: "Updated order form" },
    ],
    error: "Select at least one document or skip this question.",
  },
  {
    name: "data-use",
    required: true,
    prompt: "Will Northbank use customer data in a new way?",
    description: "Required. Your answer helps Legal route the review.",
    choices: [
      { value: "yes", label: "Yes, the use will change" },
      { value: "no", label: "No, the use stays the same" },
      { value: "unknown", label: "Still checking with the supplier" },
    ],
    error: "Choose an answer to save the intake.",
  },
] as const;

const receipts = {
  commercial: "Intake saved. Commercial Legal is next.",
  privacy: "Intake saved. Privacy counsel will review the proposed use.",
  confirm: "Intake saved. Privacy counsel will confirm how the data will be used.",
};

export default function QuestionnaireSpecimen() {
  const titleId = useId();
  const inputId = useId();
  const [activeItem, setActiveItem] = useState<string>(questions[0].name);
  const [receipt, setReceipt] = useState<keyof typeof receipts | null>(null);
  const activeIndex = questions.findIndex((question) => question.name === activeItem);

  function saveIntake(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const answers = new FormData(event.currentTarget);
    const dataUse = answers.get("data-use");
    setReceipt(dataUse === "no" ? "commercial" : dataUse === "yes" ? "privacy" : "confirm");
  }

  return (
    <div className="@container mx-auto w-full min-w-0 max-w-xl">
      <header className="flex items-start gap-3 rounded-lg border border-border bg-muted/40 p-3 sm:p-4">
        <span className="grid size-9 shrink-0 place-items-center rounded-md border border-border bg-background">
          <FileCheck2 aria-hidden="true" className="size-5" weight="duotone" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-medium text-muted-foreground">
            <bdi>Matter intake <span aria-hidden="true">·</span> <span className="font-mono">INT-0264</span></bdi>
          </p>
          <h3 className="mt-0.5 text-base font-semibold leading-snug" id={titleId}>
            Northbank supplier renewal
          </h3>
        </div>
      </header>

      <Questionnaire
        aria-labelledby={titleId}
        className="mt-5"
        item={activeItem}
        items={questions}
        shortcuts="numbers"
        onItemChange={setActiveItem}
        onChange={() => setReceipt(null)}
        onSubmit={saveIntake}
      >
        <QuestionnaireProgress
          className="flex w-full flex-col gap-2"
          render={({ children, ...props }, { current, total }) => (
            <div {...props}>
              <span dir="auto" className="self-start">{typeof children === "string" && children}</span>
              <span aria-hidden="true" className="flex gap-1.5">
                {Array.from({ length: total }, (_, index) => (
                  <span className={styles.segment} data-reached={index < current} key={index}>
                    <span className={styles.segmentFill} />
                  </span>
                ))}
              </span>
            </div>
          )}
        />

        <div className={styles.steps}>
          {questions.map((question, index) => (
            <QuestionnaireItem
              key={question.name}
              name={question.name}
              multiple={"multiple" in question && question.multiple}
              required={question.required}
              aria-hidden={question.name !== activeItem || undefined}
              data-before={index < activeIndex || undefined}
            >
              <QuestionnaireTitle className="w-full text-lg font-semibold">
                <bdi>{question.prompt}</bdi>
              </QuestionnaireTitle>
              <QuestionnaireDescription className={styles.description}>
                <bdi>{question.description}</bdi>
              </QuestionnaireDescription>
              <QuestionnaireChoices>
                {question.choices.map((choice) => (
                  <QuestionnaireChoice key={choice.value} value={choice.value}>
                    <span className="font-medium"><bdi>{choice.label}</bdi></span>
                    {"detail" in choice && (
                      <QuestionnaireChoiceDescription><bdi>{choice.detail}</bdi></QuestionnaireChoiceDescription>
                    )}
                  </QuestionnaireChoice>
                ))}
                {"inputLabel" in question && (
                  <div className="grid min-w-0 gap-1.5 pt-1">
                    <label className="text-sm font-medium" htmlFor={inputId}>{question.inputLabel}</label>
                    <QuestionnaireInput dir="auto" id={inputId} placeholder="e.g. Renewal notice clause" />
                  </div>
                )}
              </QuestionnaireChoices>
              <QuestionnaireError className={styles.error}>
                <TriangleAlertIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                <span><bdi>{question.error}</bdi></span>
              </QuestionnaireError>
            </QuestionnaireItem>
          ))}
        </div>

        <QuestionnaireActions className={styles.actions}>
          <QuestionnairePrevious className="min-h-11 max-sm:px-2" />
          <QuestionnaireSkip className="min-h-11 max-sm:px-2" />
          <QuestionnaireNext className="min-h-11 w-full" />
          <QuestionnaireSubmit className="min-h-11 w-full">Save intake</QuestionnaireSubmit>
        </QuestionnaireActions>

        <div className={styles.receipt}>
          {Object.values(receipts).map((message) => (
            <span aria-hidden="true" className={styles.reserve} key={message}>
              <CircleCheck className="mt-0.5 size-4 shrink-0" />
              <span><bdi>{message}</bdi></span>
            </span>
          ))}
          <div role="status" aria-atomic="true">
            {receipt && (
              <span className={styles.saved} key={receipt}>
                <CircleCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0" weight="duotone" />
                <span><bdi>{receipts[receipt]}</bdi></span>
              </span>
            )}
          </div>
        </div>
      </Questionnaire>
    </div>
  );
}
