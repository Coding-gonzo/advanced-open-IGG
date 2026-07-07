/*
 * Copyright 2008-present, David Karnok & Contributors
 * The file is part of the Open Imperium Galactica project.
 *
 * The code should be distributed under the LGPL license.
 * See http://www.gnu.org/licenses/lgpl.html for details.
 */

package hu.openig.model;

import java.util.EnumMap;
import java.util.Map;

/**
 * Stores local advanced-economy resources for one planet.
 * @author OpenAI, 2026.07.07.
 */
public class PlanetResourceStore {
    /** The stored amounts. */
    private final Map<EconomicResource, Double> amounts = new EnumMap<>(EconomicResource.class);

    /**
     * Get the current amount.
     * @param resource the resource
     * @return the amount
     */
    public double get(EconomicResource resource) {
        Double value = amounts.get(resource);
        return value != null ? value : 0d;
    }

    /**
     * Set the current amount.
     * @param resource the resource
     * @param amount the amount
     */
    public void set(EconomicResource resource, double amount) {
        if (amount > 0d && Math.abs(amount) <= Double.MAX_VALUE) {
            amounts.put(resource, amount);
        } else {
            amounts.remove(resource);
        }
    }

    /**
     * Add an amount and clamp it to the supplied capacity.
     * @param resource the resource
     * @param amount the amount to add
     * @param capacity the storage capacity
     * @return the actual amount added
     */
    public double add(EconomicResource resource, double amount, double capacity) {
        if (amount <= 0d || capacity <= 0d) {
            return 0d;
        }
        double before = get(resource);
        double after = Math.min(capacity, before + amount);
        set(resource, after);
        return after - before;
    }

    /**
     * @return all stored amounts
     */
    public Iterable<Map.Entry<EconomicResource, Double>> entries() {
        return amounts.entrySet();
    }

    /** Clear all resource amounts. */
    public void clear() {
        amounts.clear();
    }
}
