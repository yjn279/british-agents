# Operations (MVP)

## Daily run

- Run once per day after 06:00 JST.
- Input window: previous day (00:00-23:59 JST).
- `runDailyEditionBatch` で `directorAgent` を起動する（workflowは使わない）。
- Output should include:
  - `editionId`
  - `rankedTopics`
  - `articleDrafts`
  - `visualDrafts`
  - `layout`
  - `frontPageImagePath`
  - `postPreview`

## Approval

- Human reviews generated frontpage image and logs.
- Only approved editions proceed to posting stage.

## Failure handling

- If RSS collection yields no items, mark edition as `failed`.
- If rendering fails, keep logs and stop posting.
- Retrigger manually after fixing source or prompt issues.

## Compliance note

This MVP is limited to personal development and non-commercial use.
