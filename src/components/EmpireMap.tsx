import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { feature, mesh } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import countriesTopo from 'world-atlas/countries-110m.json';
import { formatAreaShort, formatCoords, formatSpan } from '../data/db';
import type { Empire } from '../types';

const W = 880;
const H = 430;

const topo = countriesTopo as unknown as Topology<{
  countries: GeometryCollection;
  land: GeometryCollection;
}>;
const worldLand = feature(topo, topo.objects.land);
const countryBorders = mesh(topo, topo.objects.countries, (a, b) => a !== b);
const graticule = geoGraticule10();

interface Props {
  empires: Empire[];
  focusEmpire?: Empire;
  height?: number;
  defaultZoom?: boolean;
  showLocalityStrip?: boolean;
}

function pinRadius(area: number): number {
  return Math.max(4, Math.min(13.5, 3.6 + Math.sqrt(area) * 1.65));
}

export function EmpireMap({
  empires,
  focusEmpire,
  height = 420,
  defaultZoom = Boolean(focusEmpire),
  showLocalityStrip = false,
}: Props) {
  const canZoomFocus = Boolean(focusEmpire);
  const canZoomCollection = !focusEmpire && empires.length > 0 && empires.length < 100;
  const canZoom = canZoomFocus || canZoomCollection;

  const [zoom, setZoom] = useState(defaultZoom && canZoom);
  const uid = useId().replace(/:/g, '');
  const frameClipId = `ei-frame-${uid}`;

  const { path, project, isZoomed } = useMemo(() => {
    const projection = geoNaturalEarth1();
    let zoomed = false;

    if (zoom && focusEmpire) {
      const spanLat = 18;
      const spanLon = 32;
      const s = Math.max(-80, focusEmpire.lat - spanLat);
      const n = Math.min(82, focusEmpire.lat + spanLat);
      const w = Math.max(-178, focusEmpire.lon - spanLon);
      const e = Math.min(178, focusEmpire.lon + spanLon);
      projection.fitExtent(
        [
          [26, 26],
          [W - 26, H - 26],
        ],
        {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'MultiPoint',
            coordinates: [
              [w, s],
              [e, n],
              [w, n],
              [e, s],
            ],
          },
        }
      );
      zoomed = true;
    } else if (zoom && empires.length > 0 && canZoomCollection) {
      const lats = empires.map((c) => c.lat);
      const lons = empires.map((c) => c.lon);
      const lonSpan = Math.max(...lons) - Math.min(...lons);
      const latSpan = Math.max(...lats) - Math.min(...lats);
      if (lonSpan < 190) {
        const latPad = Math.max(9, latSpan * 0.35);
        const lonPad = Math.max(14, lonSpan * 0.35);
        projection.fitExtent(
          [
            [28, 28],
            [W - 28, H - 28],
          ],
          {
            type: 'Feature',
            properties: {},
            geometry: {
              type: 'MultiPoint',
              coordinates: [
                [Math.max(-178, Math.min(...lons) - lonPad), Math.max(-80, Math.min(...lats) - latPad)],
                [Math.min(178, Math.max(...lons) + lonPad), Math.min(82, Math.max(...lats) + latPad)],
              ],
            },
          }
        );
        zoomed = true;
      } else {
        projection.fitExtent(
          [
            [8, 8],
            [W - 8, H - 8],
          ],
          { type: 'Sphere' }
        );
      }
    } else {
      projection.fitExtent(
        [
          [8, 8],
          [W - 8, H - 8],
        ],
        { type: 'Sphere' }
      );
    }

    return {
      path: geoPath(projection),
      project: (lon: number, lat: number) => projection([lon, lat]),
      isZoomed: zoomed,
    };
  }, [zoom, focusEmpire, empires, canZoomCollection]);

  const landPath = path(worldLand) ?? '';
  const bordersPath = path(countryBorders) ?? '';
  const spherePath = path({ type: 'Sphere' }) ?? '';
  const graticulePath = path(graticule) ?? '';
  const focusXY = focusEmpire ? project(focusEmpire.lon, focusEmpire.lat) : null;

  const osmUrl = focusEmpire
    ? `https://www.openstreetmap.org/?mlat=${focusEmpire.lat}&mlon=${focusEmpire.lon}#map=8/${focusEmpire.lat}/${focusEmpire.lon}`
    : '';

  return (
    <div className="world-map-wrap">
      {canZoom && (
        <div className="map-toolbar">
          <button type="button" className={!zoom ? 'on' : ''} onClick={() => setZoom(false)}>
            World view
          </button>
          <button type="button" className={zoom ? 'on' : ''} onClick={() => setZoom(true)}>
            Zoom to region
          </button>
          <span className="map-toolbar-meta muted">
            {focusEmpire
              ? `Centered on ${focusEmpire.capital_name} (${focusEmpire.name})`
              : `${empires.length} imperial capital${empires.length === 1 ? '' : 's'} scaled by peak territory`}
          </span>
        </div>
      )}

      <div className="map-frame">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="world-map-svg"
          style={{ maxBlockSize: `${height}px` }}
          role="img"
          aria-label={
            focusEmpire
              ? `Natural Earth capital map centered on ${focusEmpire.capital_name}, capital of the ${focusEmpire.name}`
              : `Natural Earth world map showing ${empires.length} imperial capitals scaled by peak territory`
          }
        >
          <defs>
            <clipPath id={frameClipId}>
              <rect width={W} height={H} rx={10} />
            </clipPath>
          </defs>

          <g clipPath={`url(#${frameClipId})`}>
            <rect className="map-ocean" width={W} height={H} />
            <path className="map-sphere" d={spherePath} />
            <path className="map-graticule" d={graticulePath} />
            <path className="map-land" d={landPath} />
            <path className="map-borders" d={bordersPath} />

            <g>
              {empires
                .filter((e) => e.id !== focusEmpire?.id)
                .map((e) => {
                  const xy = project(e.lon, e.lat);
                  if (!xy) return null;
                  if (isZoomed && (xy[0] < -16 || xy[0] > W + 16 || xy[1] < -16 || xy[1] > H + 16)) {
                    return null;
                  }
                  const r = pinRadius(e.peak_area_m_km2);
                  return (
                    <Link key={e.id} to={`/empires/${e.id}/`}>
                      <circle
                        cx={xy[0]}
                        cy={xy[1]}
                        r={r}
                        className={e.peak_area_m_km2 >= 10 ? 'map-pin-mega' : 'map-pin-peer'}
                      >
                        <title>{`${e.name} — ${e.capital_name} · ${formatAreaShort(e.peak_area_m_km2)} (${formatSpan(e.start_year, e.end_year)})`}</title>
                      </circle>
                    </Link>
                  );
                })}
            </g>

            {focusEmpire && focusXY && (
              <g transform={`translate(${focusXY[0]},${focusXY[1]})`}>
                <circle className="map-pin-halo" r={22} />
                <circle className="map-pin-ring" r={12} />
                <circle className="map-pin-active" r={6.5}>
                  <title>{`${focusEmpire.name} — ${focusEmpire.capital_name} (${formatCoords(focusEmpire.lat, focusEmpire.lon)})`}</title>
                </circle>
              </g>
            )}
          </g>
        </svg>
      </div>

      {showLocalityStrip && focusEmpire && (
        <ul className="map-locality-list">
          <li>
            <span className="map-dot" aria-hidden="true" />
            <strong>{focusEmpire.capital_name}</strong>
            <span className="muted">
              {' '}
              &middot; {focusEmpire.name} ({focusEmpire.region_name})
            </span>
            <span className="map-site-tag">{formatCoords(focusEmpire.lat, focusEmpire.lon)}</span>
            <p className="muted map-locality-note">
              <span>{formatSpan(focusEmpire.start_year, focusEmpire.end_year)}</span>
              <span> &middot; Peak {formatAreaShort(focusEmpire.peak_area_m_km2)}</span>
              <span> &middot; </span>
              <a href={osmUrl} target="_blank" rel="noreferrer">
                OpenStreetMap &nearr;
              </a>
            </p>
          </li>
        </ul>
      )}
    </div>
  );
}
