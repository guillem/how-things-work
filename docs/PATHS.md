# Paths

Each path is an ordered reading of existing topics. A topic stays in its category.
Give each path a `##` block, one-line Title and Promise fields, and a list of
named chapters containing comma-separated catalogue slugs. A chapter can have
one indented `>` line with the question its lessons help answer.

Stops must be unique within a path and follow any prerequisites that are also
stops. Off-path prerequisites stay on the explainer’s “Read first” list.
The build validates the reading order against `docs/TOPICS.md`.

The language-model path has several ways through the same lessons. Add
`&route=essentials`, `&route=chat`, `&route=run`, `&route=change` or
`&route=assistant` to `?path=language-models`. See the [route guide](AI-WALKTHROUGH.md#choose-a-route).
Keep the complete order below. [The selections](../src/lib/ai-path/routes.ts)
reuse original scene IDs and follow this order. A shorter first reading lives
beside the full text in `steps.ts`. Check its controls without visiting skipped
steps first. Put a prediction before the reader sees the result, explain what
to check, and let them continue with or without answering.

An unabridged lesson shares its catalogue bookmark across routes. A shortened
lesson has a separate bookmark and completion mark. Changing depth at a scene
opens that scene, while the link at the top resumes the other reading.

## language-models

- **Title:** How a language model works
- **Promise:** Start with a short chat. Follow its words through a model, or jump to chapter 5 to run one locally. In chapter 7, compare real replies before and after fine-tuning.
- **Chapters:**
  - First predictions: how-chatbots-answer, learning-from-data, ngram-text-models
    > How does a chatbot use earlier words to predict the next one?
  - The network: gradient-descent, neural-networks, embeddings
    > How can practice change the numbers inside a network?
  - The model: language-models, transformers, tokenization, positional-encoding, residual-stream-logit-lens
    > How does a model decide which parts of your question matter?
  - Training and serving: training-a-tiny-language-model, scaling-laws, rlhf-alignment, chain-of-thought-scratchpad, kv-cache-inference, speculative-decoding
    > How do we train a model and make it answer faster?
  - Files from Hugging Face: model-downloads, model-files, weight-quantization
    > What did you download, and how can the same model fit in a smaller file?
  - Running locally: local-model-memory, chat-templates, local-inference
    > Will it fit on your computer, and what happens when you press Send?
  - Teaching a task: prompting-and-evaluation, fine-tuning, lora-adapters, qlora
    > Can a small model learn to recommend the right lesson for a new question?
  - Building an assistant: retrieval-augmented-generation, structured-output, tool-calling, agent-harnesses
    > How can an app find evidence, use tools and check a model’s work?
