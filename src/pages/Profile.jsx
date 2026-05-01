import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { getUserByUsername } from '../api/user.api'
import { normalizeList } from '../utils/apiHelpers'
import { formatDateShort } from '../utils/formatDate'
import Avatar from '../components/common/Avatar'
import Button from '../components/common/Button'
import ListingGrid from '../components/listing/ListingGrid'
import Loader from '../components/common/Loader'

export default function Profile() {
  const { username } = useParams()
  const me = useSelector((state) => state.auth.user)
  const [profile, setProfile] = useState(null)
  const [profileMeta, setProfileMeta] = useState({
    recentListings: [],
    reviews: [],
    avgRating: null,
  })
  const [tab, setTab] = useState('listings')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      setLoading(true)
      try {
        const data = await getUserByUsername(username)
        const payload = data?.data || data
        const user = payload?.user || payload
        if (!cancelled) {
          setProfile(user)
          setProfileMeta({
            recentListings: payload?.recentListings || user?.listings || [],
            reviews: payload?.reviews || user?.reviews || [],
            avgRating: payload?.avgRating ?? user?.avgRating ?? null,
          })
        }
      } catch (e) {
        console.log(e)
        if (!cancelled) setProfile(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [username])

  if (loading) return <Loader />
  if (!profile) {
    return (
      <div className="px-4 py-16 text-center text-text-secondary">
        User not found.
      </div>
    )
  }

  const isOwn = me?.username === profile.username
  const listings = normalizeList(profileMeta.recentListings)
  const reviews = profileMeta.reviews || []
  const joined = profile.createdAt || profile.created_at

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="rounded-xl border border-border bg-white p-6 shadow-sm md:flex md:items-start md:gap-6">
        <Avatar src={profile.avatar_url || profile.avatar} alt="" size="xl" />
        <div className="mt-4 flex-1 md:mt-0">
          <h1 className="text-2xl font-bold text-text-primary">
            {profile.full_name || profile.username}
          </h1>
          <p className="text-text-muted">@{profile.username}</p>
          {profile.bio && (
            <p className="mt-2 text-sm text-text-secondary">{profile.bio}</p>
          )}
          <p className="mt-2 text-sm text-text-secondary">
            {profile.city}
            {profile.state ? `, ${profile.state}` : ''}
          </p>
          <p className="mt-1 text-xs text-text-muted">
            Joined {formatDateShort(joined)}
          </p>
          <div className="mt-4 flex flex-wrap gap-6 text-sm">
            <span>
              <strong>{listings.length}</strong> listings
            </span>
            <span>
              <strong>{reviews.length}</strong> reviews
            </span>
            <span>
              <strong>{profileMeta.avgRating ?? '—'}</strong> rating
            </span>
          </div>
          {isOwn && (
            <Link to="/profile/edit" className="mt-4 inline-block">
              <Button variant="outline">Edit Profile</Button>
            </Link>
          )}
        </div>
      </div>

      <div className="mt-8 border-b border-border">
        <div className="flex gap-6">
          <button
            type="button"
            className={`border-b-2 pb-2 text-sm font-medium ${
              tab === 'listings'
                ? 'border-primary text-primary'
                : 'border-transparent text-text-muted'
            }`}
            onClick={() => setTab('listings')}
          >
            Listings
          </button>
          <button
            type="button"
            className={`border-b-2 pb-2 text-sm font-medium ${
              tab === 'reviews'
                ? 'border-primary text-primary'
                : 'border-transparent text-text-muted'
            }`}
            onClick={() => setTab('reviews')}
          >
            Reviews
          </button>
        </div>
      </div>

      <div className="mt-6">
        {tab === 'listings' && <ListingGrid listings={listings} loading={false} />}
        {tab === 'reviews' && (
          <ul className="space-y-3">
            {reviews.length === 0 && (
              <p className="text-text-muted">No reviews yet.</p>
            )}
            {reviews.map((r, i) => (
              <li
                key={i}
                className="rounded-xl border border-border bg-white p-4 shadow-sm"
              >
                <p className="text-sm text-text-primary">
                  {r.comment || r.text}
                </p>
                <p className="mt-1 text-xs text-text-muted">
                  {formatDateShort(r.created_at)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
