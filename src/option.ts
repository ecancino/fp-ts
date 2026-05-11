import { pipe } from "fp-ts/function";
import {
  type Option,
  map,
  fromPredicate,
  isSome,
  fromNullable,
  alt,
  getOrElse,
} from "fp-ts/Option";
import { addPrefix, head, isEven, toUpperCase } from "./common";

const prefixWithBest = addPrefix("Best");

function getBestMovie(titles: ReadonlyArray<string>): Option<string> {
  return pipe(titles, head, map(toUpperCase), map(prefixWithBest));
}

// const getBestMovie = flow<
//   [ReadonlyArray<string>],
//   Option<string>,
//   Option<string>,
//   Option<string>
// >(head, map(toUpperCase), map(prefixWithBest));

const bestMovie = getBestMovie(["An American in Rome", "Winter Holidays"]);

// console.dir({
//   bestMovie,
//   noMovie: getBestMovie([]),
// });

const getEven = fromPredicate(isEven);

const numbers = Array.from({ length: 100 }, (_, i) => getEven(i));

console.dir(numbers.filter(isSome).map(toString));

type Movie = Readonly<{
  title: string;
  year: number;
  rating: number;
  award?: string;
}>;

const getMovieAwardHighlite = (movie: Movie): Option<string> =>
  pipe(
    movie?.award,
    fromNullable,
    map((award) => `${movie.title} awarded with ${award}`),
  );

const getMovieTop10Highlite = (movie: Movie): Option<string> =>
  pipe(
    movie,
    fromPredicate(({ rating }) => rating <= 10),
    map(({ rating }) => `In Top 10 at position ${rating}`),
  );

const getMovieHighLite = (movie: Movie): string =>
  pipe(
    movie,
    getMovieAwardHighlite,
    alt(() => getMovieTop10Highlite(movie)),
    getOrElse(() => `Released in ${movie.year}`),
  );

const oscarMovie: Movie = {
  title: "The Kingdom of Monads",
  year: 2026,
  rating: 1,
  award: "Oscar",
};

const noAward: Movie = {
  title: "The Kingdom of Monads",
  year: 2026,
  rating: 1,
};

const noRating: Movie = {
  title: "The Kingdom of Monads",
  year: 2026,
  rating: 100,
};

console.dir({
  oscarMovie: getMovieHighLite(oscarMovie),
  noAward: getMovieHighLite(noAward),
  noRating: getMovieHighLite(noRating),
});
