/* eslint-disable no-nested-ternary */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-restricted-syntax */
/* eslint-disable no-underscore-dangle */
/* eslint-disable react/react-in-jsx-scope */
import { useEffect, useRef, useState } from 'react';
import { useQuery } from 'react-query';
import { ComposableMap, Geographies, Geography } from 'react-simple-maps';
import { scaleOrdinal } from 'd3-scale';
import {
 Col, message, Row, Spin,
} from 'antd';
import { AxiosError } from 'axios';
import { studentByTimezone } from '../../../services/graph';
import { ErrorResponse } from '../../Users/UserTable.interface';

function CountriesChart() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [chartSize, setChartSize] = useState({ width: 600, height: 290 });

  const { data, isLoading } = useQuery(['student-by-timezone'], studentByTimezone, {
    onError: (err: AxiosError<ErrorResponse>) => {
      message.error(err?.response?.data?.message);
    },
  });

  const [geoLoading, setGeoLoading] = useState(true);
  const [geoData, setGeoData] = useState<any>(null);
  const [hoveredCountry, setHoveredCountry] = useState<{
    name: string;
    value: number;
  } | null>(null);

  useEffect(() => {
    fetch('/custom.geo.json')
      .then((res) => res.json())
      .then((geo) => {
        setGeoData(geo);
        setGeoLoading(false);
      })
      .catch((err) => {
        // eslint-disable-next-line no-console
        console.error('Failed to load GeoJSON:', err);
        setGeoLoading(false);
      });
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const { clientWidth, clientHeight } = containerRef.current;
        setChartSize({ width: clientWidth, height: clientHeight });
      }
    };
    handleResize();
    const resizeObserver = new ResizeObserver(() => handleResize());
    if (containerRef.current) resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  const countryNameMap: Record<string, string> = {
    unitedStates: 'United States of America',
    unitedArabEmirates: 'United Arab Emirates',
    unitedKingdom: 'United Kingdom',
    Scotland: 'Scotland',
  };

  const transformedData = data?.map((item: any) => {
      const raw = item?.country;
      const mappedName = countryNameMap[raw] || raw;
      return { name: mappedName, value: item?._count?._all };
    }) || [];

  const dataMap: Record<string, number> = {};
  transformedData?.forEach((d: any) => {
    dataMap[d?.name] = d?.value;
  });

  // 🚨 Diagnostic: find which data keys don't match any GeoJSON country
  useEffect(() => {
    if (!geoData) return;
    const normalize = (str: string) => str?.toLowerCase()?.replace(/[^a-z]/g, '');
    const geoNames = new Set<string>();
    geoData?.features?.forEach((geo: any) => {
      const name = geo?.properties?.name;
      if (name) geoNames?.add(normalize(name));
    });
  }, [geoData, dataMap]);

  // 🎨 Categorical color scale: assign each country a distinct color
  const colors = [
    '#FFE100',
    '#D91E18',
    '#FF9500',
    '#AF52DE',
    '#00C7BE',
    '#FF6633',
    '#067460',
    '#E67E22',
    '#ED66AF',
    '#1ABC9C',
    '#9B59B6',
    '#34495E',
  ];
  const colorScale = scaleOrdinal<string>().domain(Object.keys(dataMap)).range(colors);
  // for commit /
  return (
    <div
      ref={containerRef}
      className="flex justify-center items-start h-[300px] w-full bg-white p-[10px] rounded-[21px] shadow-sm border-[1px] border-solid border-[#8E8E93] tablet:h-[280px]"
    >
      {isLoading || geoLoading ? (
        <div className="flex justify-center items-center w-full h-[277px]">
          <Spin />
        </div>
      ) : (
        <div className="flex h-full w-full flex-col">
          <h3
            className="text-[18px] leading-[22px] w-full text-left font-bold
             text-text_black_70 my-2 tablet:text-[16px] tablet:leading-[20px] mobile:text-[14px] mobile:leading-[18px] tablet:my-1"
          >
            Students By Country
          </h3>
          {geoData && transformedData.length > 0 && (
            <ComposableMap
              projection="geoNaturalEarth1"
              projectionConfig={{
                scale: chartSize.width / 4,
                center: [0, 10],
              }}
              width={chartSize?.width}
              height={250}
              style={{ width: '100%', height: '250px' }}
            >
              <Geographies geography={geoData}>
                {({ geographies }: any) => geographies?.map((geo: any) => {
                    const rawGeoName = geo?.properties?.name || 'Unknown';

                    // Normalize for matching: strip case & symbols
                    const normalize = (str: string) => str?.toLowerCase()?.replace(/[^a-z]/g, '');
                    const normalizedGeoName = normalize(rawGeoName);

                    // Find a data key by normalized comparison
                    let matchedKey: string | null = null;
                    for (const key of Object.keys(dataMap)) {
                      if (normalize(key) === normalizedGeoName) {
                        matchedKey = key;
                        break;
                      }
                    }

                    const value = matchedKey ? dataMap[matchedKey] : 0;
                    let fill: string;
                    let stroke: string;

                    if (matchedKey) {
                      fill = colorScale(matchedKey);
                      stroke = '#868686';
                    } else {
                      fill = '#FFFFFF';
                      stroke = '#868686';
                    }

                    return (
                      <Geography
                        key={geo?.rsmKey}
                        geography={geo}
                        fill={fill}
                        stroke={stroke}
                        strokeWidth={0.25}
                        style={{
                          default: { outline: 'none' },
                          hover: { fill: '#40A9FF', outline: 'none' },
                          pressed: { outline: 'none' },
                        }}
                        onMouseEnter={() => {
                          setHoveredCountry({ name: rawGeoName, value });
                        }}
                        onMouseLeave={() => setHoveredCountry(null)}
                      />
                    );
                  })}
              </Geographies>
            </ComposableMap>
          )}
          <div className="w-full p-2">
            {hoveredCountry ? (
              <Row className="w-full p-2 space-y-1 border-[1px] border-solid border-[#8E8E93] rounded-[10px] min-h-[60px]">
                <Col xs={8} sm={8} md={8} lg={8} xl={8} className="flex items-center gap-2">
                  <div
                    className="w-[10px] h-[10px] mobile:w-[8px] mobile:h-[8px] rounded-full"
                    style={{
                      backgroundColor: colorScale(hoveredCountry?.name),
                    }}
                  />
                  <span className="text-[13px] font-[500] text-[#000] opacity-70 mobile:text-[11px]">Country</span>
                </Col>
                <Col xs={16} sm={16} md={16} lg={16} xl={16} className="text-right">
                  <span className="text-[14px] font-[500] text-[#000] opacity-70 mobile:text-[12px]">
                    {hoveredCountry?.name}
                  </span>
                </Col>

                <Col xs={8} sm={8} md={8} lg={8} xl={8} className="flex items-center gap-2">
                  <div
                    className="w-[10px] h-[10px] mobile:w-[8px] mobile:h-[8px] rounded-full"
                    style={{
                      backgroundColor: colorScale(hoveredCountry?.name),
                    }}
                  />
                  <span className="text-[13px] font-[500] text-[#000] opacity-70 mobile:text-[11px]">Students</span>
                </Col>
                <Col xs={16} sm={16} md={16} lg={16} xl={16} className="text-right">
                  <span className="text-[14px] font-[500] text-[#000] opacity-70 mobile:text-[12px]">
                    {hoveredCountry?.value}
                  </span>
                </Col>
              </Row>
            ) : geoData && transformedData.length > 0 ? (
              <Col
                span={24}
                className="text-center py-4 text-[14px] font-[500] text-[#000] opacity-70 min-h-[60px] tablet:text-[12px] tablet:py-2"
              >
                Hover over a country to see details
              </Col>
            ) : (
              ''
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default CountriesChart;
