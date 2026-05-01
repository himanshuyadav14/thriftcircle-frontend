import { useState } from 'react'
import { PLACEHOLDER_IMAGE } from '../../utils/constants'
import { listingImageUrls } from '../../utils/listingImages'

export default function ListingImages({ images = [] }) {
  const urls = listingImageUrls(images)
  const list = urls.length > 0 ? urls : [PLACEHOLDER_IMAGE]
  const [active, setActive] = useState(0)
  const main = list[active] || PLACEHOLDER_IMAGE

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-xl border border-border bg-white shadow-sm">
        <img
          src={main}
          alt=""
          className="aspect-[4/5] w-full object-cover md:aspect-square"
          onError={(e) => {
            e.target.src = PLACEHOLDER_IMAGE
          }}
        />
      </div>
      {list.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {list.map((src, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setActive(i)}
              className={
                'h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 ' +
                (i === active ? 'border-primary' : 'border-transparent')
              }
            >
              <img
                src={src}
                alt=""
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.target.src = PLACEHOLDER_IMAGE
                }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
