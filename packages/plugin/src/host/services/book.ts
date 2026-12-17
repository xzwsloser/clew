import { NotebookSchema, type Notebook } from '@clew/shared';
import type { DshKvTable } from '../../types/dsh.js';

export class BookService {
  private tail = Promise.resolve();
  constructor(private table: DshKvTable<Notebook>) {}
  read(repoId: string) {
    const book = NotebookSchema.parse(this.table.get(repoId) ?? { repoId, revision: 0, pages: [] });
    if (book.repoId !== repoId) throw Error('Notebook repository mismatch');
    return book;
  }
  save(book: Notebook) {
    const result = this.tail.then(async () => {
      if (this.read(book.repoId).revision !== book.revision)
        throw Error('Notebook changed in another tab. Copy your draft before reloading.');
      const next = NotebookSchema.parse({ ...book, revision: book.revision + 1 });
      await this.table.put(book.repoId, next);
      return next;
    });
    this.tail = result.then(
      () => {},
      () => {},
    );
    return result;
  }
}
