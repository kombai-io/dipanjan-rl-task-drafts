import { useId } from 'react';
import { Link } from 'react-router-dom';
import { Price } from '@st/ui';
import type { Product } from '@st/shared/contracts/catalog';
import { routes } from '../../routes.ts';

/** A short list of catalog pieces, each linking to its editor. */
export function PieceList({
  heading,
  pieces,
  empty,
  colour = false,
}: {
  heading: string;
  pieces: Product[];
  empty: string;
  colour?: boolean;
}) {
  const id = useId();
  return (
    <section className="panel office-piece-list" aria-labelledby={id}>
      <h2 id={id}>
        {heading} <span className="office-count">{pieces.length}</span>
      </h2>
      {pieces.length ? (
        <div className="office-piece-scroll">
          <table aria-labelledby={id}>
            <thead>
              <tr>
                <th scope="col">Piece</th>
                {colour && <th scope="col">Colour</th>}
                <th scope="col" className="num">
                  Price
                </th>
              </tr>
            </thead>
            <tbody>
              {pieces.map((piece) => (
                <tr key={piece.slug}>
                  <td>
                    <Link className="link-under" to={routes.url('product', { slug: piece.slug })}>
                      {piece.name}
                    </Link>
                  </td>
                  {colour && <td>{piece.color}</td>}
                  <td className="num">
                    <Price amount={piece.price} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p>{empty}</p>
      )}
    </section>
  );
}
