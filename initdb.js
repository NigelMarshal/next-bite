// Makes meals.db with the sample meals, if it is not there yet.
import("./lib/database.mjs").then(({ openDatabase }) => openDatabase().close());
