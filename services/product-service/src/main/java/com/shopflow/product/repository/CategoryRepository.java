package com.shopflow.product.repository;

import com.shopflow.product.domain.Category;
import com.shopflow.product.web.CategoryResponse;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface CategoryRepository extends JpaRepository<Category, UUID> {

    Optional<Category> findBySlug(String slug);

    @Query("""
            select new com.shopflow.product.web.CategoryResponse(c.id, c.slug, c.name, count(p))
            from Category c left join Product p on p.category = c and p.active = true
            group by c.id, c.slug, c.name
            order by c.name""")
    List<CategoryResponse> findAllWithProductCount();
}
