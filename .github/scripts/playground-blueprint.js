/**
 * Builds the Playground blueprint for PR preview links.
 *
 * Usage: node .github/scripts/playground-blueprint.js <plugin-zip-url>
 *
 * Env:
 *   REPO_NAME  - plugin slug in playground.json to replace with the zip URL.
 *   PR_LABELS  - JSON array of PR labels ({ name }). Every `plugin:<slug>`
 *                label adds that WordPress.org plugin to the preview.
 *
 * Prints the blueprint JSON on stdout; diagnostics go to stderr so they
 * never end up inside the link.
 */
const fs = require( 'fs' );

const zipUrl = process.argv[ 2 ];
if ( ! zipUrl ) {
	console.error( 'Usage: playground-blueprint.js <plugin-zip-url>' );
	process.exit( 1 );
}

const blueprint = JSON.parse(
	fs.readFileSync( '.wordpress-org/blueprints/playground.json', 'utf8' )
);

blueprint.plugins = blueprint.plugins.map( ( plugin ) =>
	plugin === process.env.REPO_NAME ? zipUrl : plugin
);

let labels = [];
try {
	labels = JSON.parse( process.env.PR_LABELS || '[]' );
} catch ( e ) {
	console.error( `Could not parse PR labels, adding no extra plugins: ${ e.message }` );
}

for ( const { name } of labels ) {
	if ( typeof name !== 'string' || ! name.startsWith( 'plugin:' ) ) {
		continue;
	}
	const slug = name.slice( 'plugin:'.length ).trim();
	if ( slug && ! blueprint.plugins.includes( slug ) ) {
		blueprint.plugins.push( slug );
	}
}

console.error( `Playground plugins: ${ blueprint.plugins.join( ', ' ) }` );
process.stdout.write( JSON.stringify( blueprint ) );
