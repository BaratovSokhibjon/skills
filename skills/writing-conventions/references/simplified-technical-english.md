# Simplified Technical English

These rules are a short working subset of ASD-STE100. The full standard has 53 writing rules and a dictionary of about 900 approved words. This file does not include the dictionary, so text that follows it is STE-style, not STE-compliant. Do not claim compliance or certification.

## Words

- Use one word for one meaning, and use the same word each time. Do not change "delete" to "remove" for variety.
- Use a simple, common word when one is available: "use", not "utilize".
- Keep technical names exactly as they are: products, commands, paths, identifiers, field names, and quoted errors.
- Do not write a noun group of more than three words. Technical names are an exception.
- Keep articles, subjects, and verbs. Do not remove them to make a sentence shorter.

## Verbs

- Use the active voice. Use the passive voice only in descriptions, when the agent is unknown.
- Use the infinitive, the imperative, and the simple present, past, and future tenses.
- Use a past participle only as an adjective: "the file is damaged".
- Use an "-ing" word only in a technical name: "load balancing".
- Do not build complex verb phrases: "The test failed", not "The test has been failing".

## Sentences and paragraphs

- Instructions: a maximum of 20 words in each sentence, and one instruction in each sentence.
- Descriptions: a maximum of 25 words in each sentence.
- Write about one topic in each paragraph, with a maximum of six sentences.
- Use a vertical list for complex text.
- Put a condition before its instruction: "If the build fails, read the log."
- Start a safety instruction with a clear command or condition.

## Examples

| Before | After |
|---|---|
| The migration should be run after the backup has been completed. | Make the backup. Then run the migration. |
| Unit tests are passing, with integration tests having been skipped because Docker isn't available. | The unit tests passed. I did not run the integration tests, because Docker is not available. |

## Check before delivery

1. Find each sentence that is longer than its limit, and divide it.
2. Find each "-ing" verb, passive verb, and complex verb phrase, and correct it.
3. Find each thing that has two names, and keep one name.
4. Compare the facts with the source. Keep each number, limit, and uncertainty. If a rule changes the meaning, keep the meaning.

Source: [ASD-STE100](https://www.asd-ste100.org/), a copyright and trademark of ASD, Brussels. These rules are paraphrased from the [public summary](https://en.wikipedia.org/wiki/Simplified_Technical_English) of the January 2025 edition. Get the official document from ASD for the full rules and the dictionary.
